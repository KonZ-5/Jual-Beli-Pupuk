export const rp = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");
export const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export const ymd = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const fmtTime = (t) => new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export const total = (i) => i.stokToko + i.stokGudang;
export const status = (i) => (total(i) === 0 ? "Habis" : total(i) <= i.stokMin ? "Menipis" : "Aman");
export const match = (i, q) => (i.nama + i.kode + i.merek).toLowerCase().includes(q.toLowerCase());
