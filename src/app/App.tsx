import DemoExperience from "./DemoExperience";
import SupabaseAuth from "./SupabaseAuth";
import { getDataMode } from "@/lib/data-mode";
export default function App(){return getDataMode()==="supabase"?<SupabaseAuth/>:<DemoExperience/>;}
