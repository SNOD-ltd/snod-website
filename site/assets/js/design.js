// SNOD: "Design yours" 3D configurator (illustrative). three.js, no build step.
import * as THREE from "./vendor/three.module.min.js";
import { OrbitControls } from "./vendor/OrbitControls.js";

const ROOMS = {
  compact: { name: "Compact", w: 3, d: 3, price: "£16,995" },
  classic: { name: "Classic", w: 5, d: 3, price: "£22,995" },
  grand:   { name: "Grand",   w: 6, d: 4, price: "£28,995" },
};
const CLADDING = {
  "Walnut":     "#5B3D2A",
  "Black":      "#202020",
  "Charcoal":   "#45474A",
  "Light grey": "#8F918E",
  "Beige":      "#B8A88B",
};
const FRAMES = { "Black": "#141414", "Anthracite grey": "#3E4246" };

const state = { room: "classic", style: "Slatted", grain: "Horizontal", cladding: "Walnut", frame: "Black", extras: new Set() };

const H = 2.6;          // wall height (m)
const OVER = 0.25;      // roof overhang (m)
const FASCIA = 0.22;    // fascia height (m)
const PLINTH = 0.12;
const DOOR_W = 1.8, DOOR_H = 2.05;

const mount = document.getElementById("viewer");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
} catch (e) {
  mount.classList.add("no-webgl");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#EEEAE2");
  scene.fog = new THREE.Fog("#EEEAE2", 22, 48);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(9.5, 4.2, 11);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 7;
  controls.maxDistance = 20;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minPolarAngle = Math.PI * 0.18;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.5;
  controls.target.set(0, 1.2, 0);
  renderer.domElement.addEventListener("pointerdown", () => (controls.autoRotate = false));

  // Lights
  scene.add(new THREE.HemisphereLight("#FFFDF7", "#B9B3A1", 1.25));
  const sun = new THREE.DirectionalLight("#FFF4E2", 2.4);
  sun.position.set(8, 12, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  scene.add(sun);

  // Ground
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshStandardMaterial({ color: "#E4DFD3", roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const lawn = new THREE.Mesh(
    new THREE.CircleGeometry(8, 64),
    new THREE.MeshStandardMaterial({ color: "#B4B197", roughness: 1 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.002;
  lawn.receiveShadow = true;
  scene.add(lawn);

  // Fluted cladding texture (vertical slats)
  const texCache = {};
  function woodGrainTexture(hex) {
    const key = "wg" + hex;
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512; // = 0.6m x 0.6m, 4 boards
    const g = c.getContext("2d");
    const base = new THREE.Color(hex);
    const boards = 4, bh = c.height / boards;
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let b = 0; b < boards; b++) {
      const tone = base.clone().multiplyScalar(0.9 + rnd() * 0.2);
      g.fillStyle = "#" + tone.getHexString();
      g.fillRect(0, b * bh, c.width, bh);
      // grain
      for (let i = 0; i < 26; i++) {
        const y = b * bh + 4 + rnd() * (bh - 8);
        const shade = base.clone().multiplyScalar(0.72 + rnd() * 0.12);
        g.strokeStyle = "#" + shade.getHexString();
        g.globalAlpha = 0.35 + rnd() * 0.3;
        g.lineWidth = 0.6 + rnd() * 1.2;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= c.width; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * (1.2 + rnd() * 1.5));
        g.stroke();
      }
      g.globalAlpha = 1;
      // shadow gap between boards
      const dark = base.clone().multiplyScalar(0.35);
      g.fillStyle = "#" + dark.getHexString();
      g.fillRect(0, b * bh, c.width, 5);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    texCache[key] = t;
    return t;
  }

  function woodGrainVertical(hex) {
    const key = "wgv" + hex;
    if (texCache[key]) return texCache[key];
    const src = woodGrainTexture(hex).image;
    const c = document.createElement("canvas");
    c.width = src.height; c.height = src.width;
    const g = c.getContext("2d");
    g.translate(c.width / 2, c.height / 2);
    g.rotate(Math.PI / 2);
    g.drawImage(src, -src.width / 2, -src.height / 2);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    texCache[key] = t;
    return t;
  }

  function claddingTexture(hex) {
    if (texCache[hex]) return texCache[hex];
    const c = document.createElement("canvas");
    c.width = 256; c.height = 8;
    const g = c.getContext("2d");
    const base = new THREE.Color(hex);
    const dark = base.clone().multiplyScalar(0.55);
    const light = base.clone().lerp(new THREE.Color("#ffffff"), 0.08);
    const flutes = 8;
    for (let i = 0; i < flutes; i++) {
      const x = (i * c.width) / flutes, fw = c.width / flutes;
      const grad = g.createLinearGradient(x, 0, x + fw, 0);
      grad.addColorStop(0, "#" + dark.getHexString());
      grad.addColorStop(0.18, "#" + base.getHexString());
      grad.addColorStop(0.55, "#" + light.getHexString());
      grad.addColorStop(0.9, "#" + base.getHexString());
      grad.addColorStop(1, "#" + dark.getHexString());
      g.fillStyle = grad;
      g.fillRect(x, 0, fw, c.height);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    texCache[hex] = t;
    return t;
  }

  const room = new THREE.Group();
  scene.add(room);

  function box(w, h, d, mat, x, y, z, cast = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    room.add(m);
    return m;
  }

  function cladMat(lengthM, heightM = H) {
    const hex = CLADDING[state.cladding];
    let t;
    if (state.style === "Wood grain") {
      t = (state.grain === "Vertical" ? woodGrainVertical(hex) : woodGrainTexture(hex)).clone();
      t.repeat.set(lengthM / 0.6, heightM / 0.6);
    } else {
      t = claddingTexture(hex).clone();
      t.repeat.set(lengthM / 0.4, 1); // 8 flutes per 0.4m
    }
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.78, metalness: 0.0 });
  }

  function build() {
    while (room.children.length) {
      const c = room.children.pop();
      c.geometry?.dispose();
    }
    const { w, d } = ROOMS[state.room];
    const T = 0.12; // wall thickness
    const y0 = PLINTH;
    const frameMat = new THREE.MeshStandardMaterial({ color: FRAMES[state.frame], roughness: 0.4, metalness: 0.3 });
    const fasciaMat = new THREE.MeshStandardMaterial({ color: "#1D1D1C", roughness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({ color: "#3A4246", emissive: "#E8B06A", emissiveIntensity: 0.22, roughness: 0.06, metalness: 0.35 });
    const concrete = new THREE.MeshStandardMaterial({ color: "#B7B2A6", roughness: 0.95 });

    // Plinth / base
    box(w + 0.1, PLINTH, d + 0.1, concrete, 0, PLINTH / 2, 0);

    // Walls: back, left, right full; front built around the door opening
    box(w, H, T, cladMat(w), 0, y0 + H / 2, -d / 2 + T / 2);
    box(T, H, d, cladMat(d), -w / 2 + T / 2, y0 + H / 2, 0);
    box(T, H, d, cladMat(d), w / 2 - T / 2, y0 + H / 2, 0);

    const dx = 0; // door centred
    const sideW = (w - DOOR_W) / 2;
    const fz = d / 2 - T / 2;
    box(sideW, H, T, cladMat(sideW), -w / 2 + sideW / 2, y0 + H / 2, fz);
    box(sideW, H, T, cladMat(sideW), w / 2 - sideW / 2, y0 + H / 2, fz);
    box(DOOR_W, H - DOOR_H, T, cladMat(DOOR_W, H - DOOR_H), dx, y0 + DOOR_H + (H - DOOR_H) / 2, fz);

    // French doors: glass + frame
    const gz = d / 2 - 0.06;
    box(DOOR_W - 0.06, DOOR_H - 0.06, 0.02, glassMat, dx, y0 + DOOR_H / 2, gz, false);
    const f = 0.06;
    box(DOOR_W, f, 0.08, frameMat, dx, y0 + DOOR_H - f / 2, gz + 0.01);
    box(DOOR_W, f, 0.08, frameMat, dx, y0 + f / 2, gz + 0.01);
    box(f, DOOR_H, 0.08, frameMat, dx - DOOR_W / 2 + f / 2, y0 + DOOR_H / 2, gz + 0.01);
    box(f, DOOR_H, 0.08, frameMat, dx + DOOR_W / 2 - f / 2, y0 + DOOR_H / 2, gz + 0.01);
    box(f * 1.3, DOOR_H, 0.09, frameMat, dx, y0 + DOOR_H / 2, gz + 0.015);
    // handles
    const handle = new THREE.MeshStandardMaterial({ color: "#C9C9C9", metalness: 0.9, roughness: 0.25 });
    box(0.02, 0.22, 0.04, handle, dx - 0.09, y0 + 1.0, gz + 0.07, false);
    box(0.02, 0.22, 0.04, handle, dx + 0.09, y0 + 1.0, gz + 0.07, false);

    // Extra window (side wall)
    if (state.extras.has("Extra window")) {
      const ww = Math.min(1.2, d * 0.4), wh = 1.0;
      const wx = w / 2 + 0.005;
      box(0.02, wh, ww, glassMat, wx, y0 + 1.5, 0, false);
      box(0.06, 0.06, ww + 0.06, frameMat, wx, y0 + 1.5 + wh / 2, 0);
      box(0.06, 0.06, ww + 0.06, frameMat, wx, y0 + 1.5 - wh / 2, 0);
      box(0.06, wh, 0.06, frameMat, wx, y0 + 1.5, -ww / 2);
      box(0.06, wh, 0.06, frameMat, wx, y0 + 1.5, ww / 2);
    }

    // Roof deck + fascia with overhang
    const rw = w + OVER * 2, rd = d + OVER * 2, ry = y0 + H + FASCIA / 2;
    box(rw, FASCIA, rd, fasciaMat, 0, ry, 0);
    box(rw - 0.02, 0.01, rd - 0.02, new THREE.MeshStandardMaterial({ color: "#262624", roughness: 0.9 }), 0, ry + FASCIA / 2 + 0.005, 0);

    // Wall lights either side of doors
    if (state.extras.has("Outdoor lighting")) {
      const lampMat = new THREE.MeshStandardMaterial({ color: "#111", emissive: "#FFD9A0", emissiveIntensity: 0.9 });
      box(0.08, 0.18, 0.08, lampMat, -DOOR_W / 2 - 0.35, y0 + 2.1, d / 2 + 0.04, false);
      box(0.08, 0.18, 0.08, lampMat, DOOR_W / 2 + 0.35, y0 + 2.1, d / 2 + 0.04, false);
    }

    // Front step / decking
    if (state.extras.has("Decking")) {
      const deckMat = new THREE.MeshStandardMaterial({ color: "#8A6E52", roughness: 0.85 });
      const deckD = 1.6;
      for (let i = 0; i < Math.round(deckD / 0.15); i++) {
        box(w + 0.4, 0.06, 0.13, deckMat, 0, 0.09, d / 2 + 0.12 + i * 0.15 + 0.07);
      }
    } else {
      box(DOOR_W + 0.4, 0.08, 0.45, concrete, dx, 0.04, d / 2 + 0.28);
    }

    // Frame the camera for the size
    const size = Math.max(w, d);
    controls.minDistance = size + 4;
    controls.maxDistance = size * 3 + 8;
  }

  function resize() {
    const r = mount.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  new ResizeObserver(resize).observe(mount);
  resize();

  (function loop() {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();

  window.__snodBuild = build;
  build();
}

// ---------- UI ----------
function el(sel) { return document.querySelector(sel); }

function cladLabel() {
  return state.style === "Wood grain"
    ? `${state.cladding} wood grain (${state.grain.toLowerCase()})`
    : `${state.cladding} slatted (vertical)`;
}

function renderSummary() {
  const og = document.getElementById("grain-opt");
  if (og) og.hidden = state.style !== "Wood grain";
  const r = ROOMS[state.room];
  el("#sum-room").textContent = `The ${r.name}`;
  el("#sum-size").textContent = `${r.w}m × ${r.d}m · ${r.w * r.d}m²`;
  el("#sum-price").textContent = r.price;
  el("#sum-plus").hidden = state.extras.size === 0;
  el("#extras-note").hidden = state.extras.size === 0;
  el("#sum-finish").textContent = `${cladLabel()} cladding · ${state.frame} frames`;
  const ex = [...state.extras];
  el("#sum-extras").textContent = ex.length ? ex.join(", ") : "None added";
  el("#viewer-dims").textContent = `${r.w}.0m × ${r.d}.0m`;
  const q = new URLSearchParams({ room: state.room, cladding: cladLabel(), frame: state.frame });
  if (ex.length) q.set("extras", ex.join(", "));
  el("#send-design").href = `contact.html?${q.toString()}`;
}

function update() {
  if (window.__snodBuild) window.__snodBuild();
  renderSummary();
}

document.querySelectorAll("[data-room]").forEach((b) =>
  b.addEventListener("click", () => {
    state.room = b.dataset.room;
    document.querySelectorAll("[data-room]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    update();
  })
);
document.querySelectorAll("[data-style]").forEach((b) =>
  b.addEventListener("click", () => {
    state.style = b.dataset.style;
    document.querySelectorAll("[data-style]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    update();
  })
);
document.querySelectorAll("[data-grain]").forEach((b) =>
  b.addEventListener("click", () => {
    state.grain = b.dataset.grain;
    document.querySelectorAll("[data-grain]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    update();
  })
);
document.querySelectorAll("[data-cladding]").forEach((b) =>
  b.addEventListener("click", () => {
    state.cladding = b.dataset.cladding;
    document.querySelectorAll("[data-cladding]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    el("#cladding-name").textContent = state.cladding;
    update();
  })
);
document.querySelectorAll("[data-frame]").forEach((b) =>
  b.addEventListener("click", () => {
    state.frame = b.dataset.frame;
    document.querySelectorAll("[data-frame]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    el("#frame-name").textContent = state.frame;
    update();
  })
);
document.querySelectorAll("[data-extra]").forEach((c) =>
  c.addEventListener("change", () => {
    c.checked ? state.extras.add(c.dataset.extra) : state.extras.delete(c.dataset.extra);
    update();
  })
);

const pre = new URLSearchParams(location.search).get("room");
if (pre && ROOMS[pre]) document.querySelector(`[data-room="${pre}"]`)?.click();
renderSummary();
