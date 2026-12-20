import { useState } from "react";
import { Field, Msg, Empty, Stat } from "../components/ui.jsx";
import { rp, uid, match } from "../lib/format.js";

export default function Kasir({ data, setData, user }) {
  const [cart, setCart] = useState([]);
  const [q, setQ] = useState("");
  const [bayar, setBayar] = useState("");
  const [m, setM] = useState(null);
  const avail = data.items.filter((i) => i.stokToko > 0 && match(i, q));
  const lines = cart.map((l) => ({ ...l, it: data.items.find((i) => i.id === l.id) })).filter((l) => l.it);
  const sum = lines.reduce((a, l) => a + l.qty * l.it.hargaJual, 0);

  const add = (i) =>
    setCart((c) =>
      c.find((l) => l.id === i.id)
        ? c.map((l) => (l.id === i.id ? { ...l, qty: Math.min(l.qty + 1, i.stokToko) } : l))
        : [...c, { id: i.id, qty: 1 }]
    );
  const setQty = (i, v) =>
    setCart((c) => c.map((l) => (l.id === i.id ? { ...l, qty: Math.max(1, Math.min(parseInt(v, 10) || 1, i.stokToko)) } : l)));

  const checkout = () => {
    if (!lines.length) return setM({ t: "err", s: "Keranjang masih kosong." });
    if (+bayar < sum) return setM({ t: "err", s: "Uang bayar kurang dari total." });
    if (lines.some((l) => l.qty > l.it.stokToko)) return setM({ t: "err", s: "Ada barang yang stok tokonya tidak cukup." });
    const sale = {
      id: uid("s"), time: new Date().toISOString(), kasir: user.name, total: sum, bayar: +bayar,
      // harga dan modal disalin saat transaksi agar laporan tidak berubah bila harga diubah nanti
      lines: lines.map((l) => ({ kode: l.it.kode, nama: l.it.nama, kategori: l.it.kategori, qty: l.qty, harga: l.it.hargaJual, modal: l.it.hargaBeli })),
    };
    setData((d) => ({
      ...d,
      items: d.items.map((i) => {
        const l = lines.find((x) => x.id === i.id);
        return l ? { ...i, stokToko: i.stokToko - l.qty } : i;
      }),
      sales: [sale, ...d.sales],
    }));
    setM({ t: "ok", s: `Penjualan tersimpan. Total ${rp(sum)}, kembalian ${rp(+bayar - sum)}.` });
    setCart([]);
    setBayar("");
  };

  return (
    <>
      <h2>Kasir</h2>
      <Msg m={m} />
      <div className="row"><Field label="Cari barang"><input className="in" value={q} onChange={(e) => setQ(e.target.value)} /></Field></div>
      <div className="wrap">
        <table>
          <thead><tr><th>Kode</th><th>Nama</th><th className="num">Stok toko</th><th className="num">Harga</th><th>Aksi</th></tr></thead>
          <tbody>
            {avail.length === 0 && <Empty cols={5} text="Tidak ada barang dengan stok toko." />}
            {avail.map((i) => (
              <tr key={i.id}>
                <td>{i.kode}</td><td><b>{i.nama}</b></td><td className="num">{i.stokToko}</td><td className="num">{rp(i.hargaJual)}</td>
                <td><button className="btn" onClick={() => add(i)}>Tambah</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Keranjang</h3>
      <div className="wrap">
        <table>
          <thead><tr><th>Barang</th><th className="num">Harga</th><th style={{ width: 110 }}>Jumlah</th><th className="num">Subtotal</th><th>Aksi</th></tr></thead>
          <tbody>
            {lines.length === 0 && <Empty cols={5} text="Pilih barang di atas untuk mulai transaksi." />}
            {lines.map((l) => (
              <tr key={l.id}>
                <td>{l.it.nama}</td><td className="num">{rp(l.it.hargaJual)}</td>
                <td><input className="in" type="number" min="1" max={l.it.stokToko} value={l.qty} onChange={(e) => setQty(l.it, e.target.value)} /></td>
                <td className="num">{rp(l.qty * l.it.hargaJual)}</td>
                <td><button className="btn" onClick={() => setCart((c) => c.filter((x) => x.id !== l.id))}>Hapus</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row" style={{ marginTop: 16 }}>
        <Stat label="Total" value={rp(sum)} />
        <Field label="Uang bayar"><input className="in" type="number" min="0" value={bayar} onChange={(e) => setBayar(e.target.value)} /></Field>
        <Stat label="Kembalian" value={rp(Math.max(0, (+bayar || 0) - sum))} />
        <button className="btn pri" onClick={checkout}>Simpan penjualan</button>
      </div>
    </>
  );
}
