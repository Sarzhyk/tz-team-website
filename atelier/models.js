export const number = (v) =>
  /^\d*([.,]\d*)?$/.test(v) ? Number(String(v).replace(",", ".")) : NaN;
export const format = (n) =>
  n.toLocaleString("pl-PL", { maximumFractionDigits: 2 });
export const code = (id) =>
  id.startsWith("inquiry-") ? id : "price2026-" + id;
export const defaults = {
  bath: 12,
  room: 20,
  kitchen: 12,
  tile: 10,
  floor: 20,
  walls: 30,
};
export const models = {
  bath: "inquiry-bath",
  shower: "inquiry-shower",
  wc: "inquiry-wc",
  sink: "inquiry-sink",
  tap: "inquiry-tap",
  mirror: "inquiry-mirror",
  light: "electric-03",
  socket: "electric-01",
  sofa: "furniture-03",
  bed: "furniture-03",
  wardrobe: "furniture-04",
  table: "furniture-02",
  chest: "furniture-02",
  kitchen: "furniture-07",
  chair: "furniture-01",
  hydro: "inquiry-hydro",
  paint: "painting-01",
  primer: "painting-04",
  putty: "putty-03",
  wallpaper: "inquiry-wallpaper",
  laminate: "floor-01",
  vinyl: "floor-02",
  parquet: "floor-04",
  pattern: "floor-05",
  tile: "tile-01",
  large: "tile-03",
  mosaic: "tile-04",
  square: "tile-02",
  skirting: "skirting-01",
  holes: "tile-08",
  cut: "tile-07",
  grout: "inquiry-regrout",
  screed: "screed-01",
  switch: "electric-02",
  shelf: "inquiry-shelf",
};
export const modelId = (k) => code(models[k]);
export const pairs = [
  ["sofa", "bed"],
  ["table", "chest"],
];
export const pairFor = (id) => pairs.find((a) => modelId(a[0]) === id);
export function selected(r, q, k) {
  const id = modelId(k),
    pair = pairFor(id);
  return (
    q[id] > 0 && (!pair || q[id] >= 2 || (r.variant?.[id] || pair[0]) === k)
  );
}
