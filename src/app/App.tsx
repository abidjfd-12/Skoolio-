import { Navigate, Route, Routes } from "react-router-dom";
import PortalShell from "./PortalShell";
import ComponentShowcasePage from "./ComponentShowcase";
export default function App(){return <Routes><Route path="/" element={<Navigate to="/admin" replace/>}/><Route path="/dev/components" element={import.meta.env.DEV?<ComponentShowcasePage/>:<Navigate to="/admin" replace/>}/><Route path="*" element={<PortalShell/>}/></Routes>;}
