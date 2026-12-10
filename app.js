
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

const $ = (selector) => document.querySelector(selector);

const viewer = $("#viewer");
const status = $("#model-status");
const notice = $("#notice");
const fileInput = $("#model-file");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#0c1424");

const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 10000);
camera.position.set(4, 3, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewer.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdce8ff, 0x26334a, 2.1));

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(4, 7, 5);
scene.add(light);

const grid = new THREE.GridHelper(10, 20, 0x40516d, 0x26334a);
scene.add(grid);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = true;
controls.dampingFactor = 0.06;

const loader = new GLTFLoader();

let currentModel = null;
let currentUrl = null;
let selectedObject = null;
let currentMode = "solid";

const originalMaterials = new Map();

function resize() {
  const width = viewer.clientWidth;
  const height = viewer.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

new ResizeObserver(resize).observe(viewer);
resize();

function frameModel(model) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  model.position.sub(center);

  const distance = Math.max(
    size.x,
    size.y,
    size.z,
    1
  ) * 1.8;

  camera.position.set(distance, distance * 0.7, distance);
  controls.target.set(0, 0, 0);
  controls.update();
}

function saveOriginalMaterials(root) {
  originalMaterials.clear();

  root.traverse((object) => {
    if (!object.isMesh) return;

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    originalMaterials.set(
      object,
      materials.map((material) => material.clone())
    );
  });
}

function applyViewMode(mode) {
  currentMode = mode;

  if (currentModel) {
    currentModel.traverse((object) => {
      if (!object.isMesh) return;

      const originals = originalMaterials.get(object);
      if (!originals) return;

      const materials = originals.map((original) => {
        const material = original.clone();

        if (mode === "wireframe") {
          material.wireframe = true;
        }

        if (mode === "solid") {
          material.map = null;
          material.normalMap = null;
          material.roughnessMap = null;
          material.metalnessMap = null;
          material.color.set("#a5b4fc");
        }

        return material;
      });

      object.material = Array.isArray(object.material)
        ? materials
        : materials[0];
    });
  }

  document.querySelectorAll(".mode").forEach((button) => {
    button.classList.toggle(
      "active",
      button.dataset.mode === mode
    );
  });
}

document.querySelectorAll(".mode").forEach((button) => {
  button.addEventListener("click", () => {
    applyViewMode(button.dataset.mode);
  });
});

function showComponents(root) {
  const list = $("#component-list");
  list.innerHTML = "";

  const parts = [];

  root.traverse((object) => {
    if (object.isMesh) parts.push(object);
  });

  $("#part-count").textContent = parts.length + " PARTS";

  if (!parts.length) {
    list.textContent = "No mesh components found.";
    selectedObject = null;
    return;
  }

  parts.forEach((object, index) => {
    const row = document.createElement("label");
    row.className = "component-row";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "component";
    radio.checked = index === 0;

    const icon = document.createElement("span");
    icon.className = "part-icon";
    icon.textContent = "◇";

    const name = document.createElement("span");
    name.textContent = object.name || "Mesh " + (index + 1);

    row.append(radio, icon, name);

    row.addEventListener("click", () => {
      document.querySelectorAll(".component-row").forEach((item) => {
        item.classList.remove("selected");
      });

      row.classList.add("selected");
      radio.checked = true;
      selectedObject = object;

      notice.textContent =
        "Selected component: " + name.textContent;
    });

    list.appendChild(row);

    if (index === 0) {
      row.classList.add("selected");
      selectedObject = object;
    }
  });
}

function loadModel(file) {
  if (!file) return;

  if (currentUrl) URL.revokeObjectURL(currentUrl);

  currentUrl = URL.createObjectURL(file);
  status.textContent = "LOADING";

  loader.load(
    currentUrl,
    (gltf) => {
      if (currentModel) {
        scene.remove(currentModel);
      }

      currentModel = gltf.scene;
      scene.add(currentModel);

      saveOriginalMaterials(currentModel);
      frameModel(currentModel);
      showComponents(currentModel);
      applyViewMode("textured");

      status.textContent = "MODEL LOADED";
      notice.textContent = file.name + " loaded successfully.";

      viewer.querySelector(".empty")?.remove();
    },
    undefined,
    (error) => {
      console.error(error);
      status.textContent = "LOAD FAILED";
      notice.textContent =
        "Could not load this model. Try another GLB or GLTF file.";
    }
  );
}

fileInput.addEventListener("change", () => {
  loadModel(fileInput.files?.[0]);
});

function switchTab(tab) {
  document.querySelectorAll(".tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  $("#text-panel").hidden = tab !== "text";
  $("#image-panel").hidden = tab !== "image";
}

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    switchTab(button.dataset.tab);
  });
});

$("#image-file").addEventListener("change", (event) => {
  const file = event.target.files?.[0];

  $("#image-name").textContent =
    file ? file.name : "No image selected.";
});

$("#generate-text").addEventListener("click", () => {
  const prompt = $("#prompt").value.trim();

  if (!prompt) {
    notice.textContent = "Please describe your 3D asset first.";
    return;
  }

  notice.textContent =
    "Prompt saved in the workspace. Text-to-3D AI is not connected yet.";
});

$("#generate-image").addEventListener("click", () => {
  const file = $("#image-file").files?.[0];

  if (!file) {
    notice.textContent = "Please choose a reference image first.";
    return;
  }

  notice.textContent =
    "Image selected. Image-to-3D AI is not connected yet.";
});

$("#reset-view").addEventListener("click", () => {
  if (currentModel) {
    frameModel(currentModel);
  } else {
    camera.position.set(4, 3, 5);
    controls.target.set(0, 0, 0);
    controls.update();
  }
});

$("#export-master").addEventListener("click", () => {
  notice.textContent =
    "Master GLB export will be added in the modular export phase.";
});

$("#export-parts").addEventListener("click", () => {
  if (!selectedObject) {
    notice.textContent = "Select a component first.";
    return;
  }

  notice.textContent =
    "Selected: " + (selectedObject.name || "Mesh") +
    ". Individual GLB export is not implemented yet.";
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
