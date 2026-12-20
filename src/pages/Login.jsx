import { useState } from "react";
import { USERS } from "../data/seed.js";
import { Field } from "../components/ui.jsx";

export default function Login({ onLogin }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [e, setE] = useState("");
  const go = () => {
    const x = USERS.find((y) => y.u === u.trim().toLowerCase() && y.p === p);
    x ? onLogin(x) : setE("Username atau kata sandi salah.");
  };
  return (
    <div className="login-wrap">
      <div className="login">
        <h2>Selamat datang</h2>
        <p className="muted" style={{ marginTop: -8 }}>Masuk untuk mulai mencatat.</p>
        {e && <div className="msg err">{e}</div>}
        <div className="row"><Field label="Username"><input className="in" value={u} onChange={(x) => setU(x.target.value)} /></Field></div>
        <div className="row"><Field label="Kata sandi"><input className="in" type="password" value={p} onChange={(x) => setP(x.target.value)} onKeyDown={(x) => x.key === "Enter" && go()} /></Field></div>
        <button className="btn pri" onClick={go}>Masuk</button>
        <p className="muted">Akun contoh: pemilik / owner123 dan pegawai / staff123</p>
      </div>
    </div>
  );
}
