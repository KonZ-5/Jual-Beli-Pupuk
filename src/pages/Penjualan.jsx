import { useState } from "react";
import { Field, Empty, Stat } from "../components/ui.jsx";
import { rp, ymd, fmtTime } from "../lib/format.js";

const NOL = { from: "", to: "", kasir: "", kat: "", q: "" };

export default function Penjualan({ data }) {
  const [fl, setFl] = useState(NOL);
  const set = (k) => (e) => setFl({ ...fl, [k]: e.target.value });
  const kasirs = [...new Set(data.sales.map((s) => s.kasir))];
  const cats = [...new Set(data.items.map((i) => i.kategori))];

  const rows = data.sales
    .map((s) => {
      const ok = (!fl.from || ymd(s.time) >= fl.from) && (!fl.to || ymd(s.time) <= fl.to) && (!fl.kasir || s.kasir === fl.kasir);
      const lines = ok ? s.lines.filter((l) => (!fl.kat || l.kategori === fl.kat) && (l.nama + l.kode).toLowerCase().includes(fl.q.toLowerCase())) : [];
      return { ...s, lines, sub: lines.reduce((a, l) => a + l.qty * l.harga, 0) };
    })
    .filter((s) => s.lines.length);
  const omzet = rows.reduce((a, s) => a + s.sub, 0);
  const unit = rows.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.qty, 0), 0);

  return (
    <>
      <h2>Catatan penjualan</h2>
      <div className="row">
        <Field label="Dari tanggal"><input className="in" type="date" value={fl.from} onChange={set("from")} /></Field>
        <Field label="Sampai tanggal"><input className="in" type="date" value={fl.to} onChange={set("to")} /></Field>
        <Field label="Kasir">
          <select className="in" value={fl.kasir} onChange={set("kasir")}><option value="">Semua kasir</option>{kasirs.map((k) => <option key={k}>{k}</option>)}</select>
        </Field>
        <Field label="Kategori">
          <select className="in" value={fl.kat} onChange={set("kat")}><option value="">Semua kategori</option>{cats.map((k) => <option key={k}>{k}</option>)}</select>
        </Field>
        <Field label="Cari barang"><input className="in" value={fl.q} onChange={set("q")} /></Field>
        <button className="btn" onClick={() => setFl(NOL)}>Reset filter</button>
      </div>
      <div className="stats">
        <Stat label="Transaksi" value={rows.length} />
        <Stat label="Unit terjual" value={unit} />
        <Stat label="Omzet hasil filter" value={rp(omzet)} />
      </div>
      <h3>Hasil</h3>
      <div className="wrap">
        <table>
          <thead><tr><th>Waktu</th><th>Kasir</th><th>Barang terjual</th><th className="num">Total</th></tr></thead>
          <tbody>
            {rows.length === 0 && <Empty cols={4} text="Belum ada penjualan yang cocok dengan filter." />}
            {rows.map((s) => (
              <tr key={s.id}>
                <td>{fmtTime(s.time)}</td><td>{s.kasir}</td>
                <td>{s.lines.map((l, k) => <div key={k}>{l.nama} x {l.qty} ({rp(l.harga)})</div>)}</td>
                <td className="num"><b>{rp(s.sub)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
