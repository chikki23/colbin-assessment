import { useState } from "react";
import { api } from "../api";

export default function Register() {
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null); setErr(null);
    try {
      await api.post("/auth/register", form);
      setMsg("Registered & logged in! Open the Profile tab.");
    } catch (e: any) {
      setErr(e?.response?.data?.error?.message ?? "Registration failed");
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <label>Email</label>
      <input placeholder="you@example.com" value={form.email}
        onChange={e=>setForm(f=>({...f,email:e.target.value}))} />

      <label>Name</label>
      <input placeholder="Your full name" value={form.name}
        onChange={e=>setForm(f=>({...f,name:e.target.value}))} />

      <label>Password</label>
      <input type="password" placeholder="At least 8 characters" value={form.password}
        onChange={e=>setForm(f=>({...f,password:e.target.value}))} />

      <div className="actions">
        <button className="btn primary" type="submit">Create account</button>
      </div>
      {msg && <div className="note">{msg}</div>}
      {err && <div className="error">{err}</div>}
    </form>
  );
}
