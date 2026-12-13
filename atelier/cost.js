// Use the CommonJS calculation API. Its legacy DOM mount is never invoked.
import core from "../calculator.js";
export const {
  estimate,
  totalLabel,
  quantities,
  geometry,
  publicPrices: prices,
  validQuantity,
  matches,
  buildTemplateQuantities,
} = core;
export const price = (id) => prices.find((p) => p.id === id);
import { format, code } from "./models";
export * from "./models";
export const unit = (p, l) =>
  l === "ua"
    ? { "szt.": "шт.", mb: "пог. м", kpl: "компл.", "m²": "м²" }[p.unit] ||
      p.unit
    : p.unit;
export const amount = ({ lo, hi }, l) =>
  lo === null
    ? l === "ua"
      ? "За запитом"
      : "Do wyceny"
    : (hi === null ? (l === "ua" ? "від " : "od ") : "") +
      format(lo / 100) +
      (hi != null && lo !== hi ? " – " + format(hi / 100) : "") +
      " zł";
export function rate(p, l) {
  if (p.priceMode === "percent") return "+" + p.percent + "%";
  return (
    amount(
      {
        lo: p.priceMode === "individual" ? null : p.cents,
        hi: p.priceMode === "from" ? null : (p.maxCents ?? p.cents),
      },
      l,
    ) + (p.priceMode === "individual" ? "" : " / " + unit(p, l))
  );
}
export const surfaceIds = (kind, s) =>
  kind === "bath" || kind === "tile" || (kind === "kitchen" && s === "floor")
    ? ["tile-01", "tile-10"]
    : s === "floor"
      ? ["floor-01", "floor-07", "skirting-01"]
      : ["putty-01", "putty-03", "painting-01", "painting-04"];

export const surfaceKeys = (r, s) => {
  const keys = surfaceIds(r.kind, s);
  if (r.kind === "floor")
    keys.push("floor-02", "floor-03", "floor-04", "floor-05", "floor-06");
  if (r.kind === "tile")
    keys.push(
      "tile-02",
      "tile-03",
      "tile-04",
      "tile-05",
      "inquiry-tile-format",
    );
  if (r.kind === "walls") keys.push("inquiry-wallpaper");
  return keys.map(code);
};
export const surfaceOn = (r, s, q) =>
  !r.surfaceOff[s] && surfaceKeys(r, s).some((id) => q[id]);
