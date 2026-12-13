import * as T from "three";
import { M } from "./materials";
import { fixture, mesh } from "./objects";
import { plan } from "./layout";
import { format } from "./models";
const cube = new T.BoxGeometry();
const clamp = T.MathUtils.clamp;
export function scene(host, onSurface) {
  const canvas = host.querySelector("canvas"),
    dims = host.querySelector("#dims");
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFShadowMap;
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 180);
  const sun = new T.DirectionalLight(0xfff5e6, 2.18);
  sun.castShadow = true;
  const res = innerWidth <= 760 ? 512 : 1024;
  sun.shadow.mapSize.set(res, res);
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00025;
  sun.shadow.radius = 4;
  const fill = new T.DirectionalLight(0xe8f0ff, 1.15);
  fill.position.set(-3, 4, 6);
  world.add(
    sun,
    sun.target,
    fill,
    new T.HemisphereLight(0xfff8f1, 0xe6d9d5, 1.58),
  );
  const shell = new T.Group();
  world.add(shell);
  const models = new Map();
  let yaw = Math.PI / 4,
    pitch = 0.5,
    layout,
    width,
    height,
    frame,
    previous,
    signature;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  function build(p) {
    const { w, d, h, trim } = p;
    for (const child of shell.children)
      if (child.geometry !== cube) child.geometry.dispose();
    shell.clear();
    const panel = (m, ...args) => mesh(shell, cube, M[m], ...args);
    function cover(m, x, y, z, a, b, axis) {
      const geo = new T.PlaneGeometry(a, b);
      const uv = geo.attributes.uv;
      const scale = ["tile", "slate"].includes(m) ? 1.6 : 1.8;
      for (let i = 0; i < 4; i++)
        uv.setXY(i, (uv.getX(i) * a) / scale, (uv.getY(i) * b) / scale);
      const plane = mesh(shell, geo, M[m], x, y, z);
      plane.castShadow = false;
      plane.userData.surface = axis === "y" ? "floor" : "wall";
      if (axis === "y") plane.rotation.x = -Math.PI / 2;
      if (axis === "x") plane.rotation.y = Math.PI / 2;
    }
    panel(
      "shell",
      w / 2 - 0.06,
      -0.095,
      d / 2 - 0.06,
      w + 0.12,
      0.18,
      d + 0.12,
    );
    cover(p.floor === "tile" ? "ground" : p.floor, w / 2, 0, d / 2, w, d, "y");
    if (h) {
      panel("edge", w / 2 - 0.036, h / 2, -0.037, w + 0.072, h, 0.072);
      cover(p.wall, w / 2, h / 2, 0, w, h);
      if (!p.wallOnly) {
        panel("edge", -0.037, h / 2, d / 2, 0.072, h, d);
        cover(p.wall, 0, h / 2, d / 2, d, h, "x");
      }
      if (trim) {
        panel("linen", w / 2, 0.048, 0.015, w, 0.096, 0.03);
        panel("linen", 0.015, 0.048, d / 2, 0.03, 0.096, d);
      }
      // Soft contact along the floor/wall joints
      for (let i = 0; i < 2; i++) {
        if (i && p.wallOnly) break;
        const g = new T.PlaneGeometry(i ? 0.51 : w * 1.6, i ? d * 1.6 : 0.51);
        const s = mesh(
          shell,
          g,
          M.shadow,
          i ? 0.012 : w / 2,
          0.002,
          i ? d / 2 : 0.012,
        );
        s.rotation.x = -Math.PI / 2;
      }
    }
    sun.target.position.set(w / 2, 0, d / 2);
    sun.position.set(w / 2 + 4, 8, d / 2 + 3);
    const f = Math.max(w, d, 3) * 0.84;
    Object.assign(sun.shadow.camera, {
      left: -f,
      right: f,
      top: f,
      bottom: -f,
      far: 70,
    });
    sun.shadow.camera.updateProjectionMatrix();
  }
  function fit() {
    const { w, h, d, sample, schematic } = layout;
    camera.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(78);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const bounds = new T.Box3();
    for (const x of [-0.12, w])
      for (const y of [-0.2, h])
        for (const z of [-0.12, d])
          bounds.expandByPoint(
            new T.Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse),
          );
    const size = bounds.getSize(new T.Vector3()),
      mid = bounds.getCenter(new T.Vector3());
    const unit = Math.min(
      (width - 44) / size.x,
      (height * (sample || schematic ? 0.9 : 0.82)) / size.y,
    );
    const a = width / 2 / unit,
      b = height / 2 / unit;
    const cy = mid.y - (sample || schematic ? 0 : b * 0.035);
    Object.assign(camera, {
      left: mid.x - a,
      right: mid.x + a,
      top: cy + b,
      bottom: cy - b,
    });
    camera.updateProjectionMatrix();
    let html = "";
    function line(x, z, endX, endZ, value) {
      const project = (x, z) => {
        const v = new T.Vector3(x, -0.2, z).project(camera);
        return [((1 + v.x) * width) / 2, ((1 - v.y) * height) / 2];
      };
      const [u, v] = project(x, z),
        [x2, y2] = project(endX, endZ);
      const len = Math.hypot(x2 - u, y2 - v);
      if (len < 68) return;
      html +=
        '<div style="left:' +
        u +
        "px;top:" +
        (v + (width < 500 ? 12 : 20)) +
        "px;width:" +
        len +
        "px;transform:rotate(" +
        Math.atan2(y2 - v, x2 - u) +
        'rad)"><span>' +
        format(value) +
        " m</span></div>";
    }
    if (!sample && !schematic) {
      line(0, d, w, d, w);
      line(w, d, w, 0, d);
    }
    dims.innerHTML = html;
  }
  function draw() {
    frame = 0;
    if (!layout || !width || !height) return;
    let more = false;
    for (const obj of models.values()) {
      const data = obj.userData;
      if (!data.tween) continue;
      const t = reduce.matches
        ? 1
        : Math.min(1, (performance.now() - data.start) / 235);
      const value = data.from + (Number(data.on) - data.from) * (t * (2 - t));
      data.alpha = value;
      obj.position.y = (value - 1) * 0.07;
      for (const child of obj.children) {
        const { origin, fade } = child.userData;
        fade.opacity = origin.opacity * value;
        child.material = t === 1 ? origin : fade;
      }
      if (t === 1) {
        renderer.shadowMap.needsUpdate = true;
        data.tween = false;
        obj.visible = data.on;
      } else more = true;
    }
    renderer.render(world, camera);
    if (more) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, 1250 / Math.max(width, height)),
    );
    renderer.setSize(width, height, false);
    if (layout && width && height) {
      fit();
      schedule();
    }
  }
  new ResizeObserver(resize).observe(host);
  resize();
  let drag;
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY, yaw, pitch];
    canvas.setPointerCapture(e.pointerId);
  };
  const ray = new T.Raycaster();
  canvas.onpointerup = (e) => {
    if (!drag || drag[4] || !layout) return;
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((e.clientX - b.left) * 2) / b.width - 1,
        y: 1 - ((e.clientY - b.top) * 2) / b.height,
      },
      camera,
    );
    const hit = ray.intersectObjects(
      shell.children.filter((o) => o.userData.surface),
    )[0];
    if (hit) onSurface(hit.object.userData.surface);
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag || !layout) return;
    if (Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) return;
    drag[4] = true;
    yaw = clamp(drag[2] + (e.clientX - drag[0]) * 0.006, 0.12, 1.45);
    pitch = clamp(drag[3] + (e.clientY - drag[1]) * 0.005, 0.26, 1.13);
    fit();
    schedule();
  };
  host.querySelector("#resetView").onclick = () => {
    yaw = Math.PI / 4;
    pitch = 0.5;
    fit();
    schedule();
  };
  canvas.addEventListener("webglcontextrestored", () => {
    renderer.shadowMap.needsUpdate = true;
    schedule();
  });
  return (room, q) => {
    const p = plan(room, q),
      key = JSON.stringify(p);
    if (key !== signature) {
      signature = key;
      layout = p;
      build(p);
      const id = room.id + room.kind;
      for (const k in p.items)
        if (!models.has(k)) {
          const obj = fixture(k);
          world.add(obj);
          models.set(k, obj);
          obj.userData = { on: false, alpha: 0 };
          for (const child of obj.children) {
            const origin = child.material,
              fade = origin.clone();
            fade.transparent = true;
            child.userData = { origin, fade };
          }
        }
      for (const [k, obj] of models) {
        const pos = p.items[k],
          data = obj.userData;
        if (pos) {
          obj.position.set(pos[0], 0, pos[1]);
          obj.rotation.y = pos[2] || 0;
        }
        if (data.on !== !!pos || previous !== id) {
          data.from = data.alpha;
          data.on = !!pos;
          data.start = performance.now() - (previous !== id ? 300 : 0);
          data.tween = true;
          obj.visible = true;
        }
      }
      previous = id;
      renderer.shadowMap.needsUpdate = true;
      fit();
      schedule();
    }
    return p;
  };
}
