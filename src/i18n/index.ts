import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});
const syncDocumentLanguage = (language: string) => {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  document.documentElement.dir = i18n.dir(language);
};
i18n.on("initialized", () => syncDocumentLanguage(i18n.language));
i18n.on("languageChanged", syncDocumentLanguage);
export default i18n;
