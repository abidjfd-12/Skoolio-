import type { ReactNode } from "react";
export function RequireAuth({authenticated,children,fallback}:{authenticated:boolean;children:ReactNode;fallback?:ReactNode}){if(!authenticated)return <>{fallback??<section className="demo-forbidden"><h1>Sign in required</h1><p>Please sign in to access this workspace.</p></section>}</>;return <>{children}</>;}
