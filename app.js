
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

const viewer = document.querySelector("#viewer");
const status = document.querySelector("#model-status");
const notice = document.querySelector("#notice");
const fileInput = document.querySelector("#model-file");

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

scene.add(new THREE.GridHelper(10, 20, 0x40516d, 0x26334a));

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const loader = new GLTFLoader();
let currentModel = null;
let currentUrl = null;

function resize() {
  const w = viewer.clientWidth;
  const h = viewer.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

new ResizeObserver(resize).observe(viewer);
resize();

function frameModel(model) {
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  model.position.sub(center);

  const d = Math.max(size.x, size.y, size.z, 1) * 1.8;
  camera.position.set(d, d * 0.7, d);
  controls.target.set(0, 0, 0);
  controls.update();
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;

  if (currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = URL.createObjectURL(file);

  status.textContent = "LOADING";

  loader.load(currentUrl, (gltf) => {
    if (currentModel) scene.remove(currentModel);

    currentModel = gltf.scene;
    scene.add(currentModel);

    frameModel(currentModel);
    status.textContent = "MODEL LOADED";
    notice.textContent = file.name + " loaded successfully.";

    viewer.querySelector(".empty")?.remove();
  }, undefined, (error) => {
    console.error(error);
    status.textContent = "LOAD FAILED";
    notice.textContent = "Unable to load this 3D model.";
  });
});

document.querySelector("#generate").addEventListener("click", () => {
  notice.textContent = "AI generation connector is coming next.";
});

document.querySelector("#reset-view").addEventListener("click", () => {
  if (currentModel) frameModel(currentModel);
  else camera.position.set(4, 3, 5);
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
