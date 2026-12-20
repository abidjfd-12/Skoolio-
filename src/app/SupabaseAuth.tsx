import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getPlatformRepository, type SchoolMembership } from "@/repositories/platform-repository";

type Screen = "login" | "no-school" | "register" | "choose-school" | "portal" | "status";
type Destination = { kind: "platform" } | { kind: "school"; membership: SchoolMembership };
function errorMessage(error: unknown, fallback: string) {
  return error && typeof error === "object" && "message" in error && typeof error.message === "string" ? error.message : fallback;
}
const roleName = (role: string) => role.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

export default function SupabaseAuth() {
  const [screen, setScreen] = useState<Screen>("login");
  const [destination, setDestination] = useState<Destination | null>(null);
  const [memberships, setMemberships] = useState<SchoolMembership[]>([]);
  const [schoolName, setSchoolName] = useState("");
  const [slug, setSlug] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = getSupabaseClient();
  const platform = getPlatformRepository();

  const resolveAccess = useCallback(async (_user: User) => {
    setBusy(true);
    setError("");
    try {
      // Identity comes from Supabase's verified session; role and school are read from server-side RPCs.
      if (await platform.isPlatformAdmin()) {
        setDestination({ kind: "platform" });
        setScreen("portal");
        return;
      }
      const rows = await platform.getMyMemberships();
      setMemberships(rows);
      const active = rows.filter(row => row.membership_status === "active" && row.school_status === "active");
      if (active.length === 1) {
        setDestination({ kind: "school", membership: active[0] });
        setScreen("portal");
      } else if (active.length > 1) {
        setDestination(null);
        setScreen("choose-school");
      } else if (rows.length) {
        setDestination(null);
        setScreen("status");
      } else {
        setDestination(null);
        setScreen("no-school");
      }
    } catch (e) {
      setError(errorMessage(e, "Could not verify your school access. Please try again."));
    } finally {
      setBusy(false);
    }
  }, [platform]);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError) { setError(errorMessage(authError, "Could not verify your Google session.")); return; }
      if (data.user) void resolveAccess(data.user);
    }).catch(e => { if (active) setError(errorMessage(e, "Could not verify your Google session.")); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_IN" && session?.user) void resolveAccess(session.user);
      if (event === "SIGNED_OUT") {
        setDestination(null);
        setMemberships([]);
        setScreen("login");
        setError("");
        setMessage("");
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [resolveAccess, supabase]);

  async function signInWithGoogle() {
    setBusy(true);
    setError("");
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (oauthError) throw oauthError;
    } catch (e) {
      setError(errorMessage(e, "Google sign-in could not be started. Check the Supabase Google provider configuration."));
      setBusy(false);
    }
  }

  async function submitRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await platform.registerSchool({ name: schoolName.trim(), slug: slug.trim(), email: (await supabase.auth.getUser()).data.user?.email ?? null, phone: phone.trim() || null, address: address.trim() || null });
      setMessage("Your school registration request has been submitted and is waiting for Platform Super Admin approval.");
      const { data } = await supabase.auth.getUser();
      if (data.user) await resolveAccess(data.user);
    } catch (e) {
      setError(errorMessage(e, "The school registration request could not be submitted."));
    } finally {
      setBusy(false);
    }
  }

  const signOut = async () => { await supabase.auth.signOut(); };
  const chooseSchool = (membership: SchoolMembership) => {
    setDestination({ kind: "school", membership });
    setScreen("portal");
  };
  const activeMemberships = memberships.filter(row => row.membership_status === "active" && row.school_status === "active");

  return <main className="foundation-home">
    <section className="foundation-welcome">
      <div className="brand-mark">S</div>
      <div className="eyebrow">SKOOLIO · SMARTER SCHOOLS. SIMPLER MANAGEMENT.</div>
      {screen === "login" ? <>
        <button className="btn btn-primary" type="button" onClick={() => void signInWithGoogle()} disabled={busy}>
          {busy ? "Connecting…" : "Continue with Google"}
        </button>
      </> : <>
        <h1>{screen === "no-school" ? "No school is linked to this email" : screen === "register" ? "Register your school" : screen === "choose-school" ? "Choose your school" : screen === "portal" ? destination?.kind === "platform" ? "Platform access verified" : "School access verified" : "School access status"}</h1>
        {error && <p role="alert" className="status-chip status-error">⚠ {error}</p>}
        {message && <p role="status" className="status-chip status-pending">ⓘ {message}</p>}
        {screen === "no-school" && <div className="card">
          <p>Your Google account is verified, but no active school membership or invitation is linked to it.</p>
          <button className="btn btn-primary" onClick={() => setScreen("register")}>Register your school</button>
          <p className="muted">Or ask your school administrator to invite this email address.</p>
          <button className="btn btn-ghost" onClick={() => setMessage("Ask your school administrator to send an invitation to your verified Google email address.")}>Ask your school admin to invite you</button>
          <button className="btn btn-ghost" onClick={() => void signOut()}>Sign out</button>
        </div>}
        {screen === "register" && <form className="card" onSubmit={submitRegistration}>
          <label className="field">School name<input required minLength={2} value={schoolName} onChange={e => setSchoolName(e.target.value)} /></label>
          <label className="field">School URL slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} onChange={e => setSlug(e.target.value)} placeholder="my-school" /></label>
          <label className="field">Phone (optional)<input value={phone} onChange={e => setPhone(e.target.value)} /></label>
          <label className="field">Address (optional)<input value={address} onChange={e => setAddress(e.target.value)} /></label>
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit registration request"}</button>
          <button className="btn btn-ghost" type="button" onClick={() => setScreen("no-school")}>Back</button>
        </form>}
        {screen === "choose-school" && <div className="card">
          {activeMemberships.map(membership => <button className="btn btn-ghost" key={membership.school_id} onClick={() => chooseSchool(membership)}>{membership.school_name}</button>)}
          <button className="btn btn-ghost" onClick={() => void signOut()}>Sign out</button>
        </div>}
        {screen === "portal" && <div className="card">
          {destination?.kind === "platform" ? <><h2>Platform Super Admin</h2><p>Your platform-owner identity was verified from the server-side platform_admins record. This does not grant automatic access to confidential school records.</p><p className="muted">The real-mode platform console is not yet part of the current app shell.</p></> : destination?.kind === "school" ? <><h2>{destination.membership.school_name}</h2><p>Verified role: {roleName(destination.membership.role_key)}</p><p className="muted">Your active school membership and role were resolved from the server. Real school module portals are delivered in the next platform stages; no demo school records are loaded in Supabase mode.</p></> : null}
          {destination?.kind === "school" && activeMemberships.length > 1 && <button className="btn btn-ghost" onClick={() => setScreen("choose-school")}>Switch school</button>}
          <button className="btn btn-ghost" onClick={() => void signOut()}>Sign out</button>
        </div>}
        {screen === "status" && <div className="card">
          {memberships.map(membership => <div key={membership.school_id} style={{ padding: "12px 0", borderBottom: "1px solid var(--border)" }}><strong>{membership.school_name}</strong><p className="muted">{membership.membership_status} · {membership.school_status}</p></div>)}
          <button className="btn btn-ghost" onClick={() => void signOut()}>Sign out</button>
        </div>}
      </>}
      {screen === "login" && error && <p role="alert" className="status-chip status-error">⚠ {error}</p>}
    </section>
  </main>;
}
