import assert from "node:assert/strict";
import { plan } from "./layout";
import {
  app,
  active,
  changeType,
  state,
  resize,
  toggle,
  surface,
  override,
} from "./state";
import { models, modelId, price, quantities, selected, defaults } from "./cost";
import { kits } from "./labels";
const q = () => quantities(active(), state().property);
for (const key in models) assert(price(modelId(key)), key);
assert.equal(price("inquiry-sink").priceMode, "individual");
changeType("floor");
toggle("parquet");
resize("26");
assert.equal(q()[modelId("parquet")], 26);
assert.equal(q()[modelId("laminate")], 0);
surface("floor");
assert(!q()[modelId("parquet")]);
surface("floor");
assert.equal(q()[modelId("parquet")], 26);
override(modelId("parquet"), "21");
resize("25");
assert.equal(q()[modelId("parquet")], 21);
changeType("room");
toggle("bed");
toggle("sofa");
assert.equal(q()[modelId("bed")], 2);
toggle("sofa");
assert(selected(active(), q(), "bed"));
assert(!selected(active(), q(), "sofa"));
let count = 0;
for (const kind of Object.keys(defaults)) {
  const list = kits[kind].split(" ");
  for (const area of [1, 4, 7.5, 12, 30, 500]) {
    for (let n = 0; n < 2 ** list.length; n++) {
      const data = {},
        variant = {};
      for (const [i, k] of list.entries())
        if (n & (1 << i)) {
          const id = modelId(k);
          data[id] = (data[id] || 0) + 1;
          variant[id] = k;
        }
      const { w, d, rects } = plan(
        { kind, area, variant, surfaceOff: {} },
        data,
      );
      assert(Number.isFinite(w + d));
      for (const [i, b] of rects.entries()) {
        assert(b.x >= b.width / 2 - 0.001 && b.x + b.width / 2 <= w + 0.001);
        assert(b.z >= b.depth / 2 - 0.001 && b.z + b.depth / 2 <= d + 0.001);
        for (const a of rects.slice(i + 1))
          assert(
            Math.abs(a.x - b.x) >= (a.width + b.width) / 2 ||
              Math.abs(a.z - b.z) >= (a.depth + b.depth) / 2,
          );
      }
      count++;
    }
  }
}
console.log("Checked floor footprints in", count, "combinations");
