import ts from "typescript";

const expectedPath = "src/lib/supabase/database.types.ts";
const generatedPath = process.argv[2];
if (!generatedPath) throw new Error("Pass the generated Supabase TypeScript file path.");

const program = ts.createProgram([expectedPath, generatedPath], {
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();

function databaseType(path) {
  const source = program.getSourceFile(path);
  if (!source) throw new Error(`Cannot read type source: ${path}`);
  const declaration = source.statements.find(statement =>
    (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) &&
    statement.name.text === "Database"
  );
  if (!declaration) throw new Error(`No Database type declaration in ${path}`);
  return checker.getTypeAtLocation(declaration.name);
}
function property(type, name, path) {
  const symbol = checker.getPropertyOfType(type, name);
  if (!symbol) throw new Error(`Missing ${path}.${name}`);
  return checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration ?? symbol.declarations[0]);
}
function names(type) {
  return checker.getPropertiesOfType(type).map(symbol => symbol.getName()).sort();
}
function sameNames(expected, actual, path) {
  const left = names(expected), right = names(actual);
  if (left.join("|") !== right.join("|")) {
    throw new Error(`${path} drift: expected [${left.join(", ")}], generated [${right.join(", ")}]`);
  }
}
function literalValues(type) {
  return (type.isUnion() ? type.types : [type])
    .map(part => part.isStringLiteral() ? part.value : checker.typeToString(part))
    .sort();
}
function sameLiterals(expected, actual, path) {
  const left = literalValues(expected), right = literalValues(actual);
  if (left.join("|") !== right.join("|")) {
    throw new Error(`${path} values drift: expected [${left.join(", ")}], generated [${right.join(", ")}]`);
  }
}

const expectedDb = databaseType(expectedPath);
const generatedDb = databaseType(generatedPath);
const expectedPublic = property(expectedDb, "public", "Database");
const generatedPublic = property(generatedDb, "public", "Database");
for (const section of ["Tables", "Views", "Functions", "Enums"]) {
  const expectedSection = property(expectedPublic, section, "Database.public");
  const generatedSection = property(generatedPublic, section, "GeneratedDatabase.public");
  sameNames(expectedSection, generatedSection, `public.${section}`);
  for (const name of names(expectedSection)) {
    const expectedItem = property(expectedSection, name, `public.${section}`);
    const generatedItem = property(generatedSection, name, `generated.public.${section}`);
    if (section === "Tables") {
      const expectedRow = property(expectedItem, "Row", `public.Tables.${name}`);
      const generatedRow = property(generatedItem, "Row", `generated.public.Tables.${name}`);
      sameNames(expectedRow, generatedRow, `public.Tables.${name}.Row`);
    } else if (section === "Enums") {
      sameLiterals(expectedItem, generatedItem, `public.Enums.${name}`);
    } else if (section === "Functions") {
      const expectedArgs = property(expectedItem, "Args", `public.Functions.${name}`);
      const generatedArgs = property(generatedItem, "Args", `generated.public.Functions.${name}`);
      sameNames(expectedArgs, generatedArgs, `public.Functions.${name}.Args`);
    }
  }
}
process.stdout.write("Database type drift check passed: tables, row columns, RPCs and enums match generated Supabase types.\n");
