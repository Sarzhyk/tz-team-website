import { number, code, selected } from "./models";
export function plan(room, q) {
  const has = (k) => selected(room, q, k),
    on = (k) => q[code(k)] > 0;
  const a = Math.min(500, Math.max(1, number(room.area) || 12));
  const sample = ["floor", "tile", "walls"].includes(room.kind);
  const kitchen = room.kind === "kitchen" || has("kitchen");
  const bath =
    room.kind === "bath" || has("bath") || has("wc") || has("shower");
  const rawW =
    room.geometry && number(room.dimensions?.[0])
      ? number(room.dimensions[0])
      : Math.sqrt(a);
  const rawD =
    room.geometry && number(room.dimensions?.[1])
      ? number(room.dimensions[1])
      : a / rawW;
  let w = Math.max(1.2, Math.min(rawW, Math.sqrt(a) * 1.8)),
    d = Math.max(1.2, Math.min(rawD, Math.sqrt(a) * 1.8));
  const bare =
    sample &&
    !on("furniture-05") &&
    !has("tap") &&
    ![
      "bath",
      "shower",
      "wc",
      "sink",
      "sofa",
      "bed",
      "wardrobe",
      "table",
      "kitchen",
      "chair",
      "chest",
    ].some(has);
  if (bare) {
    w = 2.5 + Math.min(1.5, Math.sqrt(a) / 5);
    d = room.kind === "walls" ? 0.64 : w * 0.79;
  }
  const floorOnly =
    bare &&
    !["light", "shelf", "mirror", "socket", "switch", "tap"].some(has) &&
    room.kind !== "walls";
  const items = {};
  let rects = [];
  function place(k, x, z, width, depth, rot = 0) {
    const b = { x, z, width, depth };
    if (
      x - width / 2 < -0.001 ||
      z - depth / 2 < -0.001 ||
      x + width / 2 > w + 0.001 ||
      z + depth / 2 > d + 0.001 ||
      rects.some(
        (r) =>
          Math.abs(x - r.x) < (width + r.width) / 2 + 0.04 &&
          Math.abs(z - r.z) < (depth + r.depth) / 2 + 0.04,
      )
    )
      return false;
    rects.push(b);
    items[k] = [x, z, rot];
    return true;
  }
  function pack() {
    rects = [];
    for (const k in items) delete items[k];
    let start = 0.025;
    const bathroom = room.kind === "bath" && !kitchen;
    if (bathroom && has("shower")) {
      if (!place("shower", w - 0.51, 0.51, 0.98, 0.98)) return false;
    } else if (has("shower")) {
      if (!place("shower", 0.5, 0.5, 0.96, 0.96)) return false;
      start = 1.055;
    }
    if (has("kitchen")) {
      if (!place("kitchen", start + 1.22, 0.35, 2.44, 0.7)) return false;
      start += 2.51;
    }
    if (kitchen && (has("tap") || has("sink"))) {
      const x = has("kitchen") ? items.kitchen[0] - 0.55 : start + 0.36;
      if (!has("kitchen")) {
        if (!place("counter", x, 0.35, 0.72, 0.7)) return false;
        start += 0.77;
      }
      if (has("tap")) items.mixer = [x, 0.35];
      if (has("sink")) items.basin = [x, 0.35];
    }
    if (!kitchen && (has("sink") || has("mirror") || has("tap"))) {
      const x = bathroom
        ? Math.max(0.56, Math.min(w * 0.29, w - (has("shower") ? 1.63 : 0.58)))
        : start + 0.53;
      if (!place("vanity", x, 0.29, 1.04, 0.58)) return false;
      if (has("sink")) items.sink = [x, 0.29];
      if (has("tap")) items[has("sink") ? "tap" : "walltap"] = [x, 0.29];
      if (has("mirror")) items.mirror = [x, 0];
      start += 1.13;
    }
    if (
      has("wc") &&
      !(bathroom
        ? place("wc", 0.38, d - 0.43, 0.76, 0.5, Math.PI / 2)
        : place("wc", Math.max(start + 0.26, w - 0.4), 0.37, 0.48, 0.74))
    )
      return false;
    if (
      has("bath") &&
      (d < 1.77 ||
        !place("bath", bathroom ? w - 0.48 : 0.44, d - 0.89, 0.87, 1.74))
    )
      return false;
    for (const [key, width, depth] of [
      ["wardrobe", 1.24, 0.62],
      ["sofa", 2.07, 0.98],
      ["bed", 1.7, 2.1],
      ["chest", 1.24, 0.62],
      ["table", 1.27, 0.82],
      ["chair", 0.49, 0.5],
    ]) {
      if (!has(key) && !(key === "wardrobe" && on("furniture-05"))) continue;
      let ok = false;
      for (let i = 0; i <= Math.round(w * 10) && !ok; i++)
        ok = place(key, width / 2 + i * 0.1, depth / 2, width, depth);
      for (let j = 0; j <= Math.round(d * 10) && !ok; j++)
        ok = place(
          key,
          depth / 2,
          width / 2 + j * 0.1,
          depth,
          width,
          Math.PI / 2,
        );
      if (!ok)
        outer: for (let z = d - depth / 2; z >= depth / 2; z -= 0.15)
          for (let x = w - width / 2; x >= width / 2; x -= 0.15)
            if (place(key, x, z, width, depth)) {
              ok = true;
              break outer;
            }
      if (!ok) return false;
    }
    return true;
  }
  while (!pack()) {
    w += 0.22;
    d += 0.22;
  }
  // A clear strip on the return wall for wall-mounted accessories.
  let at = 0.14;
  for (const key of [
    "socket",
    "switch",
    "shelf",
    ...(kitchen ? ["mirror"] : []),
  ]) {
    if (!has(key)) continue;
    const width = ["mirror", "shelf"].includes(key) ? 0.92 : 0.2;
    if (bare && room.kind === "walls") {
      const x = w - at - width / 2;
      items[key] = [x, 0.025, 0];
      at += width + 0.08;
      continue;
    }
    let z = at + width / 2;
    for (const r of rects
      .filter((r) => r.x - r.width / 2 < 0.34)
      .sort((a, b) => a.z - b.z)) {
      if (z + width / 2 < r.z - r.depth / 2) break;
      z = r.z + r.depth / 2 + width / 2 + 0.07;
    }
    items[key] = [0.025, z, Math.PI / 2];
    at = z + width / 2 + 0.08;
    d = Math.max(d, at);
  }
  if (has("light") || on("electric-04")) {
    let z = d * 0.69;
    const x = w * 0.72;
    for (const b of ["wardrobe", "shower", "kitchen"]) {
      const obj = items[b];
      if (
        obj &&
        Math.abs(x - obj[0]) < (b === "kitchen" ? 1.42 : 0.8) &&
        Math.abs(z - obj[1]) < 0.8
      )
        z = obj[1] + 0.84;
    }
    items.light = [x, z];
    d = Math.max(d, z + 0.18);
  }
  const tile = has("mosaic")
    ? "mosaic"
    : has("large") || on("tile-05")
      ? "large"
      : has("square")
        ? "square"
        : has("tile") || on("inquiry-tile-format")
          ? "tile"
          : null;
  let floor =
    has("pattern") || on("floor-06")
      ? "pattern"
      : has("parquet")
        ? "parquet"
        : has("vinyl") || on("floor-03")
          ? "vinyl"
          : has("laminate")
            ? "laminate"
            : tile;
  if (room.kind === "bath" && room.surfaceOff.floor) floor = null;
  let wall =
    room.kind === "bath"
      ? room.surfaceOff.wall
        ? null
        : tile
      : has("wallpaper")
        ? "paper"
        : has("paint")
          ? "paint"
          : has("putty")
            ? "white"
            : has("primer")
              ? "inner"
              : null;
  if (has("hydro") && !floor) floor = "green";
  return {
    items,
    rects,
    w,
    d,
    h: floorOnly ? 0 : 2.5,
    wallOnly: bare && room.kind === "walls",
    floor: floor || "raw",
    wall: wall || "raw",
    sample: bare,
    schematic:
      !bare && (Math.abs(rawW - w) > 0.01 || Math.abs(rawD - d) > 0.01),
    trim: has("skirting"),
    bath,
  };
}
