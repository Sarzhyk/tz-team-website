// Reuse the actual site SVG sprite, including its 24-unit coordinate system.
const sprite = {
  bath: "bath",
  shower: "shower",
  wc: "wc",
  sink: "sink",
  tap: "tap",
  light: "lamp",
  room: "quick-living",
  sofa: "quick-living",
  kitchen: "quick-kitchen",
  floor: "floor",
  walls: "paint",
  tile: "grid",
  size: "area-ruler",
  down: "chevron",
  next: "arrow",
  reset: "reset-category",
  expand: "portfolio-expand",
  info: "info",
  paint: "paint",
  primer: "paint",
  putty: "plaster",
  wallpaper: "wall",
  hydro: "drop",
  holes: "mount-drill",
  cut: "area-ruler",
  square: "tile",
  large: "tile",
  mosaic: "grid",
  shelf: "furniture",
  grout: "tile",
  laminate: "floor",
  parquet: "floor",
  pattern: "tile",
  vinyl: "floor",
  skirting: "floor",
  screed: "plaster",
};
const paths = {
  mirror: "M20 11a8 9 0 11-16 0 8 9 0 1116 0ZM9 11l4-5m-3 9 6-7",
  socket: "M3 3h18v18H3zM18 12a6 6 0 11-12 0 6 6 0 1112 0Zm-8-1v2m4-2v2",
  switch: "M3 3h18v18H3zM8 7h8v10H8z",
  bed: "M3 20V5h18v15M3 12h18M3 17h18M6 12V9h5v3m2 0V9h5v3",
  wardrobe: "M4 3h16v17H4zM12 3v17m-2-10v3m4-3v3M6 20v2m12-2v2",
  chair: "M6 20V4h12v16M6 14h12M6 9h12",
  chest: "M3 5h18v14H3zM3 12h18M10 8h4m-4 7h4M5 19v2m14-2v2",
  table: "M2 8h20v3H2zM5 11v9m14-9v9M7 11v7m10-7v7",
  plus: "M4 12h16M12 4v16",
  check: "m4 12 5 5L20 6",
  list: "M9 6h12M9 12h12M9 18h12M3 5h1v1H3zM3 11h1v1H3zM3 17h1v1H3z",
  bin: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
};
export function icon(k) {
  const symbol = sprite[k] && document.getElementById(sprite[k]);
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24">' +
    (symbol?.innerHTML || '<path d="' + paths[k] + '"/>') +
    "</svg>"
  );
}
