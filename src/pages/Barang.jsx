import { useState } from "react";
import { Field, Msg, Empty } from "../components/ui.jsx";
import { rp, uid, total, status, match } from "../lib/format.js";

const EMPTY = { kode: "", nama: "", merek: "", kategori: "", stokMin: "", hargaJual: "", hargaBeli: "" };

export default function Barang({ data, setData, owner }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [form, setForm] = useState(null);
  const [m, setM] = useState(null);
  const [del, setDel] = useState(null);
  const cats = [...new Set(data.items.map((i) => i.kategori))];
  const rows = data.items.filter((i) => (!cat || i.kategori === cat) && match(i, q));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = () => {
    const f = form;
    if (!f.kode.trim() || !f.nama.trim() || !f.kategori.trim()) return setM({ t: "err", s: "Kode, nama, dan kategori wajib diisi." });
    if (data.items.some((i) => i.kode.toLowerCase() === f.kode.trim().toLowerCase() && i.id !== f.id)) return setM({ t: "err", s: "Kode barang sudah dipakai." });
    if (+f.hargaJual < 0 || +f.hargaBeli < 0 || +f.stokMin < 0) return setM({ t: "err", s: "Harga dan stok minimum tidak boleh negatif." });
    const n = { kode: f.kode.trim(), nama: f.nama.trim(), merek: f.merek.trim(), kategori: f.kategori.trim(), stokMin: +f.stokMin || 0, hargaJual: +f.hargaJual || 0, hargaBeli: +f.hargaBeli || 0 };
    setData((d) => ({
      ...d,
      items: f.id
        ? d.items.map((i) => (i.id === f.id ? { ...i, ...n } : i))
        : [...d.items, { ...n, id: uid("i"), stokToko: 0, stokGudang: 0 }],
    }));
    setM({ t: "ok", s: f.id ? "Barang diperbarui." : "Barang ditambahkan. Stok awal 0, isi lewat menu Pembelian." });
    setForm(null);
  };

  const remove = (i) => {
    if (total(i) > 0) {
      setDel(null);
      return setM({ t: "err", s: `${i.nama} masih punya stok. Barang hanya bisa dihapus jika stok 0.` });
    }
    setData((d) => ({ ...d, items: d.items.filter((x) => x.id !== i.id) }));
    setDel(null);
    setM({ t: "ok", s: "Barang dihapus." });
  };

  const edit = (i) => {
    setForm({ id: i.id, kode: i.kode, nama: i.nama, merek: i.merek, kategori: i.kategori, stokMin: i.stokMin, hargaJual: i.hargaJual, hargaBeli: i.hargaBeli });
    setM(null);
  };

  return (
    <>
      <h2>Daftar barang</h2>
      <Msg m={m} />
      <div className="row">
        <Field label="Cari kode, nama, atau merek"><input className="in" value={q} onChange={(e) => setQ(e.target.value)} /></Field>
        <Field label="Kategori">
          <select className="in" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Semua kategori</option>
            {cats.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        {owner && <button className="btn pri" onClick={() => { setForm({ ...EMPTY }); setM(null); }}>Tambah barang</button>}
      </div>

      {form && (
        <div className="box">
          <h3 style={{ marginTop: 0 }}>{form.id ? "Ubah barang" : "Tambah barang"}</h3>
          <div className="row">
            <Field label="Kode"><input className="in" value={form.kode} onChange={set("kode")} /></Field>
            <Field label="Nama"><input className="in" value={form.nama} onChange={set("nama")} /></Field>
            <Field label="Merek"><input className="in" value={form.merek} onChange={set("merek")} /></Field>
            <Field label="Kategori">
              <input className="in" list="kat" value={form.kategori} onChange={set("kategori")} />
              <datalist id="kat">{cats.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
          </div>
          <div className="row">
            <Field label="Stok minimum"><input className="in" type="number" min="0" value={form.stokMin} onChange={set("stokMin")} /></Field>
            <Field label="Harga jual"><input className="in" type="number" min="0" value={form.hargaJual} onChange={set("hargaJual")} /></Field>
            <Field label="Harga beli"><input className="in" type="number" min="0" value={form.hargaBeli} onChange={set("hargaBeli")} /></Field>
          </div>
          <p className="muted">Stok toko dan gudang tidak bisa diubah di sini. Stok bertambah lewat Pembelian dan berkurang lewat Kasir.</p>
          <button className="btn pri" onClick={submit}>Simpan barang</button>{" "}
          <button className="btn" onClick={() => setForm(null)}>Batal</button>
        </div>
      )}

      <div className="wrap">
        <table>
          <thead>
            <tr>
              <th>Kode</th><th>Nama</th><th>Merek</th><th>Kategori</th>
              <th className="num">Stok toko</th><th className="num">Stok gudang</th><th className="num">Stok min.</th>
              <th>Status</th><th className="num">Harga jual</th>
              {owner && <th className="num">Harga beli</th>}
              {owner && <th>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <Empty cols={owner ? 11 : 9} text="Tidak ada barang yang cocok." />}
            {rows.map((i) => (
              <tr key={i.id}>
                <td>{i.kode}</td><td><b>{i.nama}</b></td><td>{i.merek}</td><td>{i.kategori}</td>
                <td className="num">{i.stokToko}</td><td className="num">{i.stokGudang}</td><td className="num">{i.stokMin}</td>
                <td><span className={"badge " + status(i)}>{status(i)}</span></td>
                <td className="num">{rp(i.hargaJual)}</td>
                {owner && <td className="num">{rp(i.hargaBeli)}</td>}
                {owner && (
                  <td style={{ whiteSpace: "nowrap" }}>
                    {del === i.id ? (
                      <>
                        <button className="btn bad" onClick={() => remove(i)}>Hapus sekarang</button>{" "}
                        <button className="btn" onClick={() => setDel(null)}>Batal</button>
                      </>
                    ) : (
                      <>
                        <button className="btn" onClick={() => edit(i)}>Ubah</button>{" "}
                        <button className="btn" onClick={() => setDel(i.id)}>Hapus</button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
