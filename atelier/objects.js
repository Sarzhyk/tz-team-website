import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { M } from "./materials";
const cache = new Map();
function geo(key, create) {
  if (!cache.has(key)) cache.set(key, create());
  return cache.get(key);
}
const block = new T.BoxGeometry(),
  plane = new T.PlaneGeometry();
export function mesh(parent, geometry, m, x, y, z, w = 1, h = 1, d = 1) {
  const obj = new T.Mesh(geometry, m);
  obj.position.set(x, y, z);
  obj.scale.set(w, h, d);
  obj.castShadow = !m.transparent;
  obj.receiveShadow = !m.isMeshBasicMaterial;
  parent.add(obj);
  return obj;
}
export function fixture(kind) {
  const group = new T.Group();
  const part = (g, m, ...args) => mesh(group, g, M[m], ...args);
  function box(m, x, y, z, w, h, d, r = 0) {
    if (!r) return part(block, m, x, y, z, w, h, d);
    return part(
      geo([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)),
      m,
      x,
      y,
      z,
    );
  }
  function tube(m, x, y, z, r, h, d = r, taper = 1) {
    return part(
      geo("c" + taper, () => new T.CylinderGeometry(1, taper, 1, 32)),
      m,
      x,
      y,
      z,
      r,
      h,
      d,
    );
  }
  const ball = (m, x, y, z, w, h, d) =>
    part(
      geo("ball", () => new T.SphereGeometry(1, 24, 16)),
      m,
      x,
      y,
      z,
      w,
      h,
      d,
    );
  function ao(x, z, w, d) {
    part(plane, "shadow", x, 0.005, z, w, d).rotation.x = -Math.PI / 2;
  }
  const feet = (w, d, h) => {
    for (const x of [-w, w])
      for (const z of [-d, d])
        tube("walnut", x, h / 2, z, 0.032, h, 0.032, 0.68);
  };
  function plant(x, y, z) {
    tube("linen", x, y + 0.074, z, 0.087, 0.15, 0.087, 0.75);
    for (let i = 0; i < 9; i++) {
      const a = 2.4 * i;
      const leaf = ball(
        "green",
        x + 0.06 * Math.cos(a),
        y + 0.21 + i * 0.009,
        z + 0.06 * Math.sin(a),
        0.03,
        0.12,
        0.02,
      );
      leaf.rotation.set(Math.sin(a) * 0.9, a, -Math.cos(a) * 0.8);
    }
  }
  function bottles(x, y, z) {
    for (let i = 0; i < 2; i++) {
      tube(i ? "linen" : "walnut", x + i * 0.085, y + 0.075, z, 0.034, 0.15);
      tube("dark", x + i * 0.085, y + 0.165, z, 0.018, 0.035);
    }
  }
  function faucet(y, z) {
    tube("brass", 0, y + 0.16, z, 0.022, 0.32);
    box("brass", 0, y + 0.31, z + 0.089, 0.04, 0.04, 0.21, 0.01);
    tube("brass", 0, y + 0.28, z + 0.18, 0.019, 0.044);
    box("brass", 0.05, y + 0.1, z, 0.084, 0.018, 0.016);
  }
  // Hollow glazed surfaces with a rolled edge and recessed basin.
  function bowl(x, y, z, w, h, d) {
    const profile = [
      [0.01, 0],
      [0.7, 0],
      [0.82, 0.06],
      [0.95, 0.6],
      [1, 0.94],
      [0.99, 1],
      [0.94, 1],
      [0.91, 0.95],
      [0.83, 0.49],
      [0.72, 0.27],
      [0.55, 0.21],
      [0.001, 0.21],
    ];
    const g = geo(
      "basin",
      () =>
        new T.LatheGeometry(
          profile.map(([r, v]) => new T.Vector2(r, v)),
          48,
        ),
    );
    part(g, "white", x, y, z, w / 2, h, d / 2);
    tube("metal", x, y + h * 0.22, z, 0.028, 0.01);
  }
  switch (kind) {
    case "bath":
      ao(0, 0, 1.26, 2.25);
      bowl(0, 0.02, 0, 0.79, 0.59, 1.69);
      box("walnut", 0, 0.635, -0.41, 0.8, 0.032, 0.18, 0.012);
      bottles(-0.24, 0.65, -0.41);
      break;
    case "shower":
      box("white", 0, 0.042, 0, 0.95, 0.084, 0.96, 0.03);
      box("metal", 0, 1.5, -0.46, 0.09, 1.32, 0.032);
      for (const x of [-0.46, 0.46])
        for (const z of [-0.45, 0.45])
          box("dark", x, 1.08, z, 0.025, 2.16, 0.025);
      for (const y of [0.1, 2.15]) {
        box("dark", 0, y, 0.45, 0.94, 0.026, 0.026);
        for (const x of [-0.46, 0.46]) box("dark", x, y, 0, 0.025, 0.026, 0.9);
      }
      box("glass", -0.46, 1.12, 0, 0.008, 2.04, 0.9);
      box("glass", 0.46, 1.12, 0, 0.008, 2.04, 0.9);
      box("glass", 0, 1.12, 0.45, 0.92, 2.04, 0.008);
      box("dark", 0.11, 1.12, 0.45, 0.014, 2.04, 0.02);
      box("brass", 0.18, 1.1, 0.485, 0.023, 0.32, 0.034);
      tube("brass", 0, 1.56, -0.39, 0.017, 1.14);
      box("brass", 0, 2.12, -0.24, 0.03, 0.03, 0.32);
      tube("brass", 0, 2.08, -0.085, 0.153, 0.043);
      tube("dark", 0, 2.05, -0.085, 0.14, 0.012);
      box("brass", 0, 1, -0.38, 0.34, 0.055, 0.065, 0.02);
      box("metal", 0, 0.086, -0.24, 0.44, 0.006, 0.046);
      bottles(-0.32, 0.09, -0.32);
      break;
    case "wc":
      ao(0, 0, 0.79, 1.04);
      box("white", 0, 0.465, -0.243, 0.42, 0.79, 0.215, 0.043);
      tube("metal", 0, 0.861, -0.24, 0.042, 0.009);
      tube("white", 0, 0.16, 0.014, 0.164, 0.32, 0.21, 0.81);
      ball("white", 0, 0.321, 0.061, 0.201, 0.152, 0.292);
      tube("dark", 0, 0.423, 0.066, 0.194, 0.022, 0.29);
      tube("white", 0, 0.449, 0.066, 0.205, 0.039, 0.298);
      break;
    case "sink":
      ao(0, 0, 1.55, 1.02);
      box("walnut", 0, 0.52, 0, 0.96, 0.49, 0.49, 0.015);
      for (let i = 0; i < 30; i++)
        box(
          "wood",
          (i - 14.5) * 0.0315,
          0.52,
          0.25,
          0.022,
          0.475,
          0.025,
          0.004,
        );
      box("dark", 0, 0.53, 0.267, 0.93, 0.012, 0.01);
      box("white", 0, 0.792, 0, 1, 0.06, 0.54, 0.014);
      bowl(0, 0.825, 0.05, 0.5, 0.156, 0.37);
      plant(-0.375, 0.825, -0.07);
      bottles(0.302, 0.825, -0.11);
      break;
    case "walltap":
      box("brass", 0, 1.06, -0.168, 0.045, 0.045, 0.245);
      tube("brass", 0, 1.03, -0.061, 0.023, 0.067);
      break;
    case "tap":
      faucet(0.822, -0.175);
      break;
    case "mirror":
      part(plane, "halo", 0, 1.61, 0.012, 1.47, 1.47);
      for (const [m, r, z] of [
        ["bulb", 0.449, 0.029],
        ["brass", 0.43, 0.045],
        ["reflection", 0.403, 0.065],
      ]) {
        part(
          geo("disk", () => new T.CircleGeometry(1, 64)),
          m,
          0,
          1.61,
          z,
          r,
          r,
        );
      }
      break;
    case "light":
      tube("dark", 0, 2.27, 0, 0.009, 0.46);
      tube("brass", 0, 2.04, 0, 0.046, 0.14);
      ball("bulb", 0, 1.885, 0, 0.137, 0.137, 0.137);
      tube("brass", 0, 1.997, 0, 0.071, 0.13, 0.071, 2.4);
      break;
    case "socket":
    case "switch":
      box("white", 0, 1.16, 0, 0.165, 0.162, 0.035, 0.014);
      if (kind === "socket") {
        tube("inner", 0, 1.16, 0.02, 0.058, 0.012).rotation.x = Math.PI / 2;
        for (const x of [-0.022, 0.022])
          ball("metal", x, 1.16, 0.027, 0.009, 0.009, 0.005);
      } else box("inner", 0, 1.16, 0.025, 0.1, 0.1, 0.015);
      break;
    case "sofa":
      ao(0, 0, 2.86, 1.45);
      feet(0.83, 0.32, 0.21);
      box("fabric", 0, 0.261, 0, 2, 0.26, 0.91, 0.08);
      box("fabric", 0, 0.53, -0.37, 2, 0.67, 0.23, 0.085);
      for (const s of [-1, 1]) {
        box("fabric", s * 0.92, 0.46, 0, 0.21, 0.47, 0.94, 0.08);
        box("linen", s * 0.41, 0.44, 0.083, 0.81, 0.18, 0.72, 0.075);
        box(
          "linen",
          s * 0.41,
          0.705,
          -0.22,
          0.82,
          0.48,
          0.2,
          0.083,
        ).rotation.x = -0.18;
        const p = box(
          s === 1 ? "green" : "rust",
          s * 0.64,
          0.694,
          0.014,
          0.375,
          0.39,
          0.18,
          0.084,
        );
        p.rotation.set(-0.21, 0, -s * 0.22);
      }
      break;
    case "bed":
      ao(0, 0, 2.45, 2.8);
      box("walnut", 0, 0.21, 0, 1.61, 0.34, 2.07, 0.035);
      box("fabric", 0, 0.64, -0.99, 1.66, 1.2, 0.105, 0.05);
      box("linen", 0, 0.447, 0, 1.58, 0.24, 1.95, 0.09);
      box("green", 0, 0.566, 0.255, 1.63, 0.18, 1.47, 0.085);
      box("fabric", 0, 0.654, 0.58, 1.64, 0.067, 0.37, 0.03);
      for (const x of [-0.385, 0.385])
        box("white", x, 0.653, -0.69, 0.724, 0.21, 0.43, 0.1);
      break;
    case "wardrobe":
    case "chest": {
      const tall = kind === "wardrobe",
        h = tall ? 2.23 : 0.83;
      ao(0, 0, 1.9, 1);
      box("walnut", 0, h / 2, 0, 1.22, h, 0.53);
      for (let i = -1; i <= 1; i++) {
        box("wood", i * 0.397, h / 2, 0.271, 0.387, h - 0.06, 0.032);
        box(
          "brass",
          i * 0.397 + 0.115,
          h * 0.56,
          0.3,
          0.016,
          tall ? 0.55 : 0.13,
          0.024,
        );
      }
      if (!tall) plant(0.395, h, 0);
      break;
    }
    case "chair":
      feet(0.18, 0.18, 0.43);
      ao(0, 0, 0.72, 0.74);
      box("fabric", 0, 0.465, 0, 0.45, 0.09, 0.46, 0.045);
      box("wood", 0, 0.67, -0.2, 0.46, 0.46, 0.068, 0.03);
      break;
    case "table":
      feet(0.51, 0.298, 0.74);
      ao(0, 0, 1.6, 1.1);
      box("wood", 0, 0.765, 0, 1.24, 0.065, 0.79, 0.032);
      plant(0, 0.8, 0);
      break;
    case "shelf":
      box("wood", 0, 1.5, 0.103, 0.86, 0.048, 0.21);
      plant(0.24, 1.53, 0.11);
      break;
    case "kitchen":
      box("dark", 0, 0.42, 0, 2.39, 0.84, 0.58);
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.597;
        box("wood", x, 0.464, 0.3, 0.585, 0.781, 0.051);
        box("metal", x, 0.78, 0.333, 0.32, 0.023, 0.019);
        box("linen", x, 1.91, -0.127, 0.59, 0.765, 0.346, 0.008);
        box("bulb", x, 1.52, -0.006, 0.58, 0.014, 0.03);
      }
      box("white", 0, 0.882, 0, 2.43, 0.063, 0.68, 0.014);
      box("dark", 0.615, 0.922, 0, 0.62, 0.01, 0.49, 0.005);
      for (const x of [0.49, 0.74])
        for (const z of [-0.12, 0.12]) tube("metal", x, 0.929, z, 0.104, 0.005);
      plant(1.054, 0.92, -0.125);
      break;
    case "counter":
      box("white", 0, 0.882, 0, 0.72, 0.063, 0.68, 0.014);
      break;
    case "basin":
      box("metal", 0, 0.92, 0, 0.567, 0.02, 0.405, 0.008);
      box("inner", 0, 0.932, 0, 0.51, 0.012, 0.36, 0.006);
      tube("dark", 0, 0.94, 0, 0.035, 0.009);
      break;
    case "mixer":
      faucet(0.92, -0.24);
      break;
  }
  return group;
}
