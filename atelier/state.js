import core from "../calculator.js";
import {
  defaults,
  modelId,
  selected,
  quantities,
  pairFor,
  number,
  surfaceOn,
  surfaceKeys,
  buildTemplateQuantities,
} from "./cost";
const key = "tz-atelier-1";
function template(id, kind) {
  return {
    ...core.newRoom(id),
    kind,
    area: String(defaults[kind]),
    variant: {},
    dimensions: [],
  };
}
function start() {
  const room = core.fresh();
  room.rooms = [template(1, "bath")];
  room.rooms[0].overrides["inquiry-mirror"] = "1";

  return { room, manual: core.fresh(), mode: "room", lang: "pl", drafts: {} };
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (
      saved &&
      ["room", "manual"].includes(saved.mode) &&
      ["pl", "ua"].includes(saved.lang)
    ) {
      for (const m of ["room", "manual"]) {
        const data = saved[m],
          clean = core.restore(data);
        for (const r of clean.rooms) {
          const raw = data.rooms.find((a) => a.id === r.id);
          r.auto = raw?.auto || {};
          r.suspended = raw?.suspended || {};
          r.dimensions = raw?.dimensions || [];
          r.draft = raw?.draft;
          r.variant = raw?.variant || {};
        }
        saved[m] = { ...clean, serial: Math.max(clean.serial, data.serial) };
      }
      return saved;
    }
  } catch {}
  return start();
}
export const app = load(),
  state = () => app[app.mode],
  active = () => state().rooms.find((r) => r.id === state().active);
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(app));
    return true;
  } catch {
    return false;
  }
}
export function changeType(kind, add) {
  const s = state(),
    r = active();
  if (add) {
    if (s.rooms.length >= 100) return;
    const item = template(++s.serial, kind);
    s.rooms.push(item);
    s.active = item.id;
  } else if (kind !== r.kind) {
    const drafts = (app.drafts[r.id] ??= {});
    drafts[r.kind] = r;
    s.rooms[s.rooms.indexOf(r)] = drafts[kind] || template(r.id, kind);
    delete drafts[kind];
  }
}
export function remove(id) {
  const s = state();
  if (s.rooms.length <= 1) return;
  s.rooms = s.rooms.filter((r) => r.id !== id);
  delete app.drafts[id];
  if (id === s.active) s.active = s.rooms[0].id;
}
export function reset() {
  const s = state();
  app[app.mode] = { ...core.fresh(), property: s.property };
  if (app.mode === "room") {
    app.drafts = {};
    state().rooms = [{ ...template(1, "bath"), area: "" }];
  }
}

export function resize(area, geometry = null) {
  const r = active();
  r.area = area;
  r.geometry = geometry;
  if (number(area) >= 1 && number(area) <= 500)
    for (const id in r.auto) {
      if (id in r.overrides) r.overrides[id] = area;
    }
}
export function override(id, value) {
  const r = active();
  if (r.auto) delete r.auto[id];
  if (value == null) delete r.overrides[id];
  else r.overrides[id] = value;
}
export function surface(s) {
  const r = active();
  const q = quantities(r, state().property);
  const on = surfaceOn(r, s, q);
  r.surfaceOff[s] = on;
  const suspended = (r.suspended ??= {});
  for (const id of surfaceKeys(r, s)) {
    if (on && id in r.overrides) suspended[id] = r.overrides[id];
    delete r.overrides[id];
    if (!on && id in suspended) {
      r.overrides[id] = r.auto?.[id] ? r.area : suspended[id];
      delete suspended[id];
    }
  }
}
export function toggle(k) {
  const r = active(),
    id = modelId(k),
    q = quantities(r, state().property),
    pair = pairFor(id);
  if (pair) {
    const other = pair.find((x) => x !== k),
      hasOther = selected(r, q, other);
    r.variant ??= {};
    r.variant[id] = hasOther ? other : k;
    r.overrides[id] = String(Number(hasOther) + Number(!selected(r, q, k)));
    return;
  }
  const base = buildTemplateQuantities(
    r.kind,
    number(r.area),
    state().property,
    r.geometry,
  );
  r.auto ??= {};
  delete r.auto[id];
  const set = [
    "parquet",
    "laminate",
    "vinyl",
    "pattern",
    "tile",
    "square",
    "large",
    "mosaic",
  ];
  if (!q[id] && set.includes(k)) {
    for (const key of set) if (q[modelId(key)]) override(modelId(key), "0");
    r.surfaceOff.floor = false;
  }
  if (q[id]) r.overrides[id] = "0";
  else if (base[id]) {
    delete r.overrides[id];
    if (!quantities(r, state().property)[id])
      r.overrides[id] = String(base[id]);
  } else {
    if (
      [
        ...set,
        "wallpaper",
        "hydro",
        "screed",
        "paint",
        "putty",
        "primer",
      ].includes(k)
    )
      r.auto[id] = true;
    r.overrides[id] = String(r.auto[id] ? number(r.area) || 1 : 1);
  }
}
