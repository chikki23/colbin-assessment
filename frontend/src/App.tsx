import { useState } from "react";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";

export default function App() {
  const [tab, setTab] = useState<"register"|"login"|"profile">("register");

  return (
    <div className="container">
      <header className="header">
        <div className="brand">Colbin <small>Recruitment Proto</small></div>
        <nav className="nav">
          <button className={`tab ${tab==="register"?"active":""}`} onClick={()=>setTab("register")}>Register</button>
          <button className={`tab ${tab==="login"?"active":""}`} onClick={()=>setTab("login")}>Login</button>
          <button className={`tab ${tab==="profile"?"active":""}`} onClick={()=>setTab("profile")}>Profile</button>
        </nav>
      </header>

      <div className="card">
        {tab==="register" && <><h2>Register</h2><p className="subtitle">Create an account and you’ll be signed in automatically.</p><Register /></>}
        {tab==="login" && <><h2>Login</h2><p className="subtitle">Use the email and password you registered with.</p><Login /></>}
        {tab==="profile" && <><h2>Profile</h2><p className="subtitle">View and update your name and bio.</p><Profile /></>}
      </div>
    </div>
  );
}
