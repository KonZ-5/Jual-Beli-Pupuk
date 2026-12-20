const KEY = "toko-app-v1";

export const load = () => {
  try {
    const s = localStorage.getItem(KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
};

export const save = (d) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* penyimpanan tidak tersedia */
  }
};
