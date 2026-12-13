import * as T from "three";
// Deterministic textures, generated once. UVs are scaled in metres.
let seed = 23;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function map(draw, size = 512) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d", { willReadFrequently: true }), size);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
function grain(ctx, s, power) {
  const a = ctx.getImageData(0, 0, s, s);
  for (let i = 0; i < a.data.length; i += 4) {
    const f = (rand() - 0.5) * power;
    for (let j = i; j < i + 3; j++) a.data[j] += f;
  }
  ctx.putImageData(a, 0, 0);
}
function stone(count = 4, ratio = 1) {
  return map((c, s) => {
    c.fillStyle = "#625649";
    c.fillRect(0, 0, s, s);
    const h = s / count,
      w = h * ratio;
    for (let i = 0; i < s; i += w)
      for (let j = 0; j < s; j += h) {
        c.fillStyle = "hsl(37 15% " + (79 + rand() * 4) + "%)";
        c.fillRect(i, j, w - 3.7, h - 3.7);
      }
    for (let i = 0; i < 3100; i++) {
      const x = rand() * s,
        y = rand() * s,
        r = rand() * 23;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rand() > 0.5 ? "#fff7e90a" : "#50433707");
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    grain(c, s, 11);
  });
}
function wood(n) {
  return map((c, s) => {
    c.fillStyle = "#705240";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < n; i++) {
      const x = (i * s) / n,
        off = rand() * s;
      for (const y of [off - s, off]) {
        c.fillStyle = "hsl(29 34% " + (50 + rand() * 13) + "%)";
        c.fillRect(x, y, s / n - (n > 1 ? 1 : 0), s - 1);
      }
    }
    for (let i = 0; i < 2000; i++) {
      const x = rand() * s,
        y = rand() * s;
      c.strokeStyle = rand() > 0.45 ? "#391f111a" : "#ffdfbe26";
      c.lineWidth = rand() * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + rand() * 5 - 2, y + 70, x + 2, y + rand() * 230);
      c.stroke();
    }
    grain(c, s, 18);
  });
}
const mat = (color, params = {}) =>
  new T.MeshStandardMaterial({ color, ...params });
const flat = (color, params = {}) =>
  new T.MeshBasicMaterial({ color, ...params });
const tiles = stone(),
  oak = wood(1),
  woodPattern = wood(5);
function glow(color) {
  return flat(0xffffff, {
    transparent: true,
    depthWrite: false,
    map: map((c, s) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, color);
      g.addColorStop(0.55, color + "88");
      g.addColorStop(1, color + "00");
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
    }, 128),
  });
}
export const M = {
  tile: mat(0xfffdf7, { map: tiles }),
  ground: mat(0xd7bea3, { map: tiles }),
  edge: mat(0xc5b69f),
  slate: mat(0x575453, { map: tiles }),
  square: mat(0xf5f5f3, { map: stone(3) }),
  large: mat(0xffffff, { map: stone(4, 2) }),
  mosaic: mat(0xfff4ef, { map: stone(14) }),
  wood: mat(0xffffff, { map: oak }),
  walnut: mat(0x906c53, { map: oak }),
  laminate: mat(0xffeddd, { map: wood(9) }),
  vinyl: mat(0xb8ada0, { map: wood(6) }),
  parquet: mat(0xecc9a2, { map: wood(5) }),
  pattern: mat(0xffffff, {
    map: map((c, s) => {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          c.save();
          c.translate(i * 128 + 64, j * 128 + 64);
          if ((i + j) % 2) c.rotate(Math.PI / 2);
          c.drawImage(woodPattern.image, -64, -64, 128, 128);
          c.restore();
        }
    }),
  }),
  shell: mat(0x665448),
  raw: mat(0x888581, { map: stone(1) }),
  paint: mat(0xe4dac9),
  paper: mat(0x868f84, { map: wood(32) }),
  white: mat(0xfff9f1, { roughness: 0.27 }),
  inner: mat(0xcac4bf),
  dark: mat(0x252527),
  brass: mat(0xdb9f63, { metalness: 0.32, roughness: 0.29 }),
  metal: mat(0x494747, { roughness: 0.28 }),
  fabric: mat(0xc8b59d),
  linen: mat(0xf8e8d0),
  green: mat(0x68725f),
  rust: mat(0xb16948),
  glass: mat(0x9ccac9, {
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    side: T.DoubleSide,
  }),
  reflection: flat(0xffffff, {
    map: map((c, s) => {
      const g = c.createLinearGradient(0, 0, s * 0.75, s);
      ["#66635e", "#c7c0b6", "#ece4d9", "#aca399", "#857974"].forEach((a, i) =>
        g.addColorStop(i * 0.25, a),
      );
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
    }),
  }),
  bulb: flat(0xffedc0),
  shadow: glow("#20140c"),
  halo: glow("#ffcb84"),
};
