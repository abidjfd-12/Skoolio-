import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getPlatformRepository } from "@/repositories/platform-repository";

type Screen = "login" | "register" | "forgot" | "reset" | "verify" | "status";
type Membership = { school_id:string; school_name:string; school_status:"pending"|"active"|"suspended"|"rejected"; role_key:string; membership_status:string };
function errorMessage(error:unknown,fallback:string){return error&&typeof error==="object"&&"message" in error&&typeof error.message==="string"?error.message:fallback;}

export default function SupabaseAuth(){
  const [screen,setScreen]=useState<Screen>(window.location.hash.includes("type=recovery")?"reset":"login");
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [name,setName]=useState("");
  const [schoolName,setSchoolName]=useState(""); const [slug,setSlug]=useState(""); const [address,setAddress]=useState(""); const [phone,setPhone]=useState("");
  const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [memberships,setMemberships]=useState<Membership[]>([]);
  const supabase=getSupabaseClient();
  const platform=getPlatformRepository();

  const loadMemberships=useCallback(async()=>{
    try {
      const data=await platform.getMyMemberships();
      const rows=data.filter(row=>row.membership_status==="active"||row.membership_status==="suspended");
      setMemberships(rows); setScreen(rows.length?"status":"register");
    } catch(e) { setError(errorMessage(e,"Could not load your school memberships.")); }
  },[platform]);
  const finishRegistration=useCallback(async(user:User)=>{
    const meta=user?.user_metadata??{};
    if(meta.skoolio_school_name&&meta.skoolio_school_slug){
      let error:{message:string;code?:string}|null=null; try { await platform.registerSchool({name:meta.skoolio_school_name,slug:meta.skoolio_school_slug,email:user.email??null,phone:meta.skoolio_phone??null,address:meta.skoolio_address??null}); } catch(e) { const caught=e as {message?:unknown;code?:unknown}; error={message:typeof caught?.message==="string"?caught.message:"School registration failed.",code:typeof caught?.code==="string"?caught.code:undefined}; }
      if(error&&error.code!=="23505") {setError(error.message);return;}
      await supabase.auth.updateUser({data:{skoolio_school_name:null,skoolio_school_slug:null,skoolio_phone:null,skoolio_address:null}});
    }
    await loadMemberships();
  },[loadMemberships,platform,supabase]);
  useEffect(()=>{
    let active=true;
    supabase.auth.getUser().then(({data})=>{if(active&&data.user)void finishRegistration(data.user);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
      if(!active)return;
      if(event==="SIGNED_IN"&&session?.user)void finishRegistration(session.user);
      if(event==="SIGNED_OUT"){setMemberships([]);setScreen("login");}
      if(event==="PASSWORD_RECOVERY")setScreen("reset");
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[finishRegistration,supabase]);

  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError("");setMessage("");
    try{
      if(screen==="login"){
        const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;
        if(data.user)await finishRegistration(data.user);
      }else if(screen==="register"){
        const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name,skoolio_school_name:schoolName,skoolio_school_slug:slug,skoolio_phone:phone,skoolio_address:address}}});
        if(error)throw error;
        setScreen("verify");setMessage("Check the local Supabase test inbox for the verification message. No production email provider is configured; production delivery is deferred to Prompt 9.");
      }else if(screen==="forgot"){
        const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin});if(error)throw error;
        setMessage("Password-reset instructions are available in the local Supabase test inbox. Production email delivery is not configured yet.");
      }else if(screen==="reset"){
        const {error}=await supabase.auth.updateUser({password});if(error)throw error;
        setMessage("Password updated. You can sign in now.");setScreen("login");
      }
    }catch(e){setError(errorMessage(e,"The request could not be completed."));}
    finally{setBusy(false);}
  }
  const active=memberships.filter(m=>m.membership_status==="active");
  const pending=active.find(m=>m.school_status==="pending");
  const suspended=active.find(m=>m.school_status==="suspended");
  const rejected=active.find(m=>m.school_status==="rejected");
  return <main className="foundation-home">
    <section className="foundation-welcome">
      <div className="brand-mark">S</div><div className="eyebrow">SKOOLIO · SMARTER SCHOOLS. SIMPLER MANAGEMENT.</div>
      <h1>{screen==="login"?"Welcome back":screen==="register"?"Register your school":screen==="forgot"?"Reset your password":screen==="reset"?"Choose a new password":screen==="verify"?"Verify your email":"School access"}</h1>
      <p>{screen==="status"?"Your school access is controlled by its current approval status.": "Secure school access. Your account and school membership are verified by Supabase."}</p>
      {error&&<p role="alert" className="status-chip status-error">⚠ {error}</p>}
      {message&&<p role="status" className="status-chip status-pending">ⓘ {message}</p>}
      {screen==="status"? <div className="card">
        {memberships.map(m=><div key={m.school_id} style={{padding:"12px 0",borderBottom:"1px solid var(--border)"}}><strong>{m.school_name}</strong><p className="muted">{m.membership_status==="suspended"?"Membership suspended":m.school_status==="pending"?"Awaiting approval":m.school_status==="suspended"?"School suspended":m.school_status==="rejected"?"Registration rejected":"Approved"} · {m.role_key.replaceAll("_"," ")}</p></div>)}
        {pending&&<p>Your registration is awaiting Platform Super Admin approval. School data remains unavailable.</p>}
        {suspended&&<p>This school is suspended. Only the status page is available.</p>}
        {rejected&&<p>This registration was rejected. Contact the platform team for the recorded reason.</p>}
        <button className="btn btn-ghost" onClick={()=>void supabase.auth.signOut()}>Sign out</button>
      </div>:screen==="verify"?<div className="card"><p>Account created. Verify your address using the message in the local test inbox, then return here to sign in.</p><button className="btn btn-primary" onClick={()=>setScreen("login")}>Back to login</button></div>:<form className="card" onSubmit={submit}>
        {screen==="register"&&<><label className="field">Your name<input required value={name} onChange={e=>setName(e.target.value)} autoComplete="name"/></label><label className="field">School name<input required minLength={2} value={schoolName} onChange={e=>setSchoolName(e.target.value)}/></label><label className="field">School URL slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e=>setSlug(e.target.value)} placeholder="my-school"/></label><label className="field">Phone (optional)<input value={phone} onChange={e=>setPhone(e.target.value)}/></label><label className="field">Address (optional)<input value={address} onChange={e=>setAddress(e.target.value)}/></label></>}
        <label className="field">Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>
        {screen!=="forgot"&&<label className="field">Password<input required type="password" minLength={8} autoComplete={screen==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy?"Please wait…":screen==="login"?"Sign in":screen==="register"?"Create account and register school":screen==="forgot"?"Send reset instructions":"Update password"}</button>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:14,fontSize:13}}>
          {screen==="login"&&<><button type="button" className="icon-button" onClick={()=>setScreen("register")}>Register school</button><button type="button" className="icon-button" onClick={()=>setScreen("forgot")}>Forgot password?</button></>}
          {(screen==="register"||screen==="forgot"||screen==="reset")&&<button type="button" className="icon-button" onClick={()=>setScreen("login")}>Back to login</button>}
        </div>
      </form>}
      <p className="muted" style={{fontSize:12,marginTop:20}}>Modules not migrated to the real backend will show demo-only data with a clear label in their portal. Demo mode remains available by setting VITE_DATA_MODE=demo. Supabase mode never mixes demo school records with real school data.</p>
    </section>
  </main>;
}
