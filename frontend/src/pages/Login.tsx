import { useState } from "react";
import { api } from "../api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null); setErr(null);
    try {
      await api.post("/auth/login", form);
      setMsg("Logged in! Open the Profile tab.");
    } catch (e: any) {
      setErr(e?.response?.data?.error?.message ?? "Login failed");
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <label>Email</label>
      <input placeholder="you@example.com" value={form.email}
        onChange={e=>setForm(f=>({...f,email:e.target.value}))} />

      <label>Password</label>
      <input type="password" placeholder="Your password" value={form.password}
        onChange={e=>setForm(f=>({...f,password:e.target.value}))} />

      <div className="actions">
        <button className="btn primary" type="submit">Login</button>
      </div>
      {msg && <div className="note">{msg}</div>}
      {err && <div className="error">{err}</div>}
    </form>
  );
}
