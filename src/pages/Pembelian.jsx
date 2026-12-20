import { useState } from "react";
import { Field, Msg, Empty } from "../components/ui.jsx";
import { rp, uid, fmtTime } from "../lib/format.js";

export default function Pembelian({ data, setData, user, owner }) {
  // Pegawai hanya boleh membeli kategori Pupuk. Ubah baris ini jika aturannya berbeda.
  const opts = data.items.filter((i) => owner || i.kategori.toLowerCase() === "pupuk");
  const [f, setF] = useState({ itemId: "", qty: "", harga: "", tujuan: "Gudang", supplier: "" });
  const [m, setM] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pick = (e) => {
    const it = data.items.find((i) => i.id === e.target.value);
    setF({ ...f, itemId: e.target.value, harga: it ? it.hargaBeli : "" });
  };

  const submit = () => {
    const it = opts.find((i) => i.id === f.itemId);
    const q = parseInt(f.qty, 10);
    const h = +f.harga;
    if (!it) return setM({ t: "err", s: "Pilih barang terlebih dahulu." });
    if (!(q > 0)) return setM({ t: "err", s: "Jumlah harus lebih dari 0." });
    if (!(h > 0)) return setM({ t: "err", s: "Harga beli satuan harus lebih dari 0." });
    const fld = f.tujuan === "Toko" ? "stokToko" : "stokGudang";
    setData((d) => ({
      ...d,
      items: d.items.map((i) => (i.id === it.id ? { ...i, hargaBeli: h, [fld]: i[fld] + q } : i)),
      purchases: [
        { id: uid("b"), time: new Date().toISOString(), by: user.name, itemId: it.id, kode: it.kode, nama: it.nama, qty: q, harga: h, tujuan: f.tujuan, supplier: f.supplier.trim() },
        ...d.purchases,
      ],
    }));
    setM({ t: "ok", s: `Pembelian ${it.nama} sebanyak ${q} masuk ke stok ${f.tujuan.toLowerCase()}.` });
    setF({ itemId: "", qty: "", harga: "", tujuan: f.tujuan, supplier: "" });
  };

  const hist = data.purchases.filter((p) => owner || p.by === user.name);
  return (
    <>
      <h2>{owner ? "Pembelian barang" : "Pembelian pupuk"}</h2>
      <Msg m={m} />
      <div className="box">
        <div className="row">
          <Field label="Barang">
            <select className="in" value={f.itemId} onChange={pick}>
              <option value="">Pilih barang</option>
              {opts.map((i) => <option key={i.id} value={i.id}>{i.kode} - {i.nama}</option>)}
            </select>
          </Field>
          <Field label="Jumlah"><input className="in" type="number" min="1" value={f.qty} onChange={set("qty")} /></Field>
          <Field label="Harga beli satuan"><input className="in" type="number" min="0" value={f.harga} onChange={set("harga")} /></Field>
        </div>
        <div className="row">
          <Field label="Masuk ke">
            <select className="in" value={f.tujuan} onChange={set("tujuan")}><option>Gudang</option><option>Toko</option></select>
          </Field>
          <Field label="Supplier (opsional)"><input className="in" value={f.supplier} onChange={set("supplier")} /></Field>
          <button className="btn pri" onClick={submit}>Simpan pembelian</button>
        </div>
      </div>
      <h3>{owner ? "Riwayat pembelian" : "Riwayat pembelian Anda"}</h3>
      <div className="wrap">
        <table>
          <thead><tr><th>Waktu</th><th>Barang</th><th className="num">Jumlah</th><th className="num">Harga satuan</th><th className="num">Total</th><th>Masuk ke</th><th>Supplier</th><th>Dicatat oleh</th></tr></thead>
          <tbody>
            {hist.length === 0 && <Empty cols={8} text="Belum ada pembelian." />}
            {hist.map((p) => (
              <tr key={p.id}>
                <td>{fmtTime(p.time)}</td><td>{p.nama}</td><td className="num">{p.qty}</td>
                <td className="num">{rp(p.harga)}</td><td className="num">{rp(p.qty * p.harga)}</td>
                <td>{p.tujuan}</td><td>{p.supplier || "-"}</td><td>{p.by}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
