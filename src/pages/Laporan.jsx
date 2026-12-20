import { Empty, Stat } from "../components/ui.jsx";
import { rp, ymd, total } from "../lib/format.js";

function Tabel({ title, desc, rows }) {
  return (
    <>
      <h3>{title}</h3>
      <div className="wrap">
        <table>
          <thead><tr><th>{desc}</th><th className="num">Unit terjual</th><th className="num">Omzet</th><th className="num">Laba kotor</th></tr></thead>
          <tbody>
            {rows.length === 0 && <Empty cols={4} text="Belum ada data penjualan." />}
            {rows.map((r) => (
              <tr key={r.k}><td>{r.k}</td><td className="num">{r.qty}</td><td className="num">{rp(r.omzet)}</td><td className="num">{rp(r.laba)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Laporan({ data }) {
  const L = data.sales.flatMap((s) => s.lines.map((l) => ({ ...l, day: ymd(s.time) })));
  const omzet = L.reduce((a, l) => a + l.qty * l.harga, 0);
  const hpp = L.reduce((a, l) => a + l.qty * l.modal, 0);
  const belanja = data.purchases.reduce((a, p) => a + p.qty * p.harga, 0);
  const nilaiStok = data.items.reduce((a, i) => a + total(i) * i.hargaBeli, 0);

  const group = (keyFn) => {
    const g = {};
    L.forEach((l) => {
      const k = keyFn(l);
      g[k] = g[k] || { k, qty: 0, omzet: 0, laba: 0 };
      g[k].qty += l.qty;
      g[k].omzet += l.qty * l.harga;
      g[k].laba += l.qty * (l.harga - l.modal);
    });
    return Object.values(g);
  };

  return (
    <>
      <h2>Laporan penjualan keseluruhan</h2>
      <div className="stats">
        <Stat label="Jumlah transaksi" value={data.sales.length} />
        <Stat label="Total omzet" value={rp(omzet)} />
        <Stat label="Harga pokok terjual" value={rp(hpp)} />
        <Stat label="Laba kotor" value={rp(omzet - hpp)} />
        <Stat label="Total pembelian" value={rp(belanja)} />
        <Stat label="Nilai stok (harga beli)" value={rp(nilaiStok)} />
      </div>
      <Tabel title="Per hari" desc="Tanggal" rows={group((l) => l.day).sort((a, b) => b.k.localeCompare(a.k))} />
      <Tabel title="Per kategori" desc="Kategori" rows={group((l) => l.kategori).sort((a, b) => b.omzet - a.omzet)} />
      <Tabel title="Per barang" desc="Barang" rows={group((l) => l.nama).sort((a, b) => b.omzet - a.omzet)} />
    </>
  );
}
