import { useEffect, useState } from "react";
import { api } from "../api";

type User = { id: string; email: string; name?: string; bio?: string | null };

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: "", bio: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.get("/users/me")
      .then(r => {
        setUser(r.data.user);
        setForm({ name: r.data.user.name ?? "", bio: r.data.user.bio ?? "" });
      })
      .catch(() => setErr("Please log in first."));
  }, []);

  const save = async () => {
    setMsg(null); setErr(null);
    try {
      const r = await api.put("/users/me", form);
      setUser(r.data.user);
      setMsg("Saved!");
    } catch (e: any) {
      setErr(e?.response?.data?.error?.message ?? "Save failed");
    }
  };

  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
    setMsg("Logged out");
  };

  if (!user) return (
    <div>
      {err && <div className="error">{err}</div>}
      {!err && <div className="kv">No user loaded.</div>}
    </div>
  );

  return (
    <div>
      <div className="kv"><b>Email:</b> {user.email}</div>

      <label>Name</label>
      <input placeholder="Your name" value={form.name}
        onChange={e=>setForm(f=>({...f,name:e.target.value}))} />

      <label>Bio</label>
      <textarea placeholder="Tell us about yourself..." value={form.bio}
        onChange={e=>setForm(f=>({...f,bio:e.target.value}))} />

      <div className="actions">
        <button className="btn primary" onClick={save}>Save</button>
        <button className="btn ghost" onClick={logout}>Logout</button>
      </div>
      {msg && <div className="note">{msg}</div>}
      {err && <div className="error">{err}</div>}
    </div>
  );
}
