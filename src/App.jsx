import { useState, useEffect } from "react";
import { SEED } from "./data/seed.js";
import { load, save } from "./lib/storage.js";
import Login from "./pages/Login.jsx";
import Barang from "./pages/Barang.jsx";
import Pembelian from "./pages/Pembelian.jsx";
import Kasir from "./pages/Kasir.jsx";
import Penjualan from "./pages/Penjualan.jsx";
import Laporan from "./pages/Laporan.jsx";

const MENU = {
  Pemilik: [["barang", "Barang"], ["beli", "Pembelian"], ["jual", "Penjualan"], ["laporan", "Laporan"]],
  Pegawai: [["barang", "Barang"], ["kasir", "Kasir"], ["beli", "Pembelian pupuk"]],
};

export default function App() {
  const [data, setData] = useState(() => load() || SEED);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("barang");
  useEffect(() => { save(data); }, [data]);

  if (!user) return <Login onLogin={(u) => { setUser(u); setTab("barang"); }} />;
  const owner = user.role === "Pemilik";

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">Aplikasi toko</div>
        {MENU[user.role].map(([k, t]) => (
          <button key={k} className="nav" aria-current={tab === k} onClick={() => setTab(k)}>{t}</button>
        ))}
        <div className="me">
          <div><b>{user.name}</b><small>{user.role}</small></div>
          <button className="btn" onClick={() => setUser(null)}>Keluar</button>
        </div>
      </aside>
      <main className="content">
        {tab === "barang" && <Barang data={data} setData={setData} owner={owner} />}
        {tab === "beli" && <Pembelian data={data} setData={setData} user={user} owner={owner} />}
        {tab === "kasir" && !owner && <Kasir data={data} setData={setData} user={user} />}
        {tab === "jual" && owner && <Penjualan data={data} />}
        {tab === "laporan" && owner && <Laporan data={data} />}
      </main>
    </div>
  );
}
