import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

// --------------------------------------------------------
// SETUP THREE.JS SCENE
// --------------------------------------------------------
const container = document.getElementById('dashboard-canvas-container');
const scene = new THREE.Scene();

const width = window.innerWidth;
const height = window.innerHeight;

// Camera
const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
camera.position.set(0, 0, 10); 

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.ReinhardToneMapping;
container.appendChild(renderer.domElement);

// Post-processing (Bloom)
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(width, height),
  1.2, // lowered strength for a calmer look
  0.4, 
  0.85 
);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// --------------------------------------------------------
// CALM IMMERSIVE 3D: MASSIVE HOLOGRAPHIC PLANET
// --------------------------------------------------------

const planetGroup = new THREE.Group();
scene.add(planetGroup);

function updatePlanetPosition() {
  if (window.innerWidth < 1024) {
    // Mobile: center the planet and push it further back so it fits on screen
    planetGroup.position.set(0, 0, -8);
  } else {
    // Desktop: shift it to the right to balance the UI panels
    planetGroup.position.set(2, 0, 0);
  }
}
updatePlanetPosition();

// 1. Massive Inner Core (Dark to provide solid backing)
const coreGeo = new THREE.SphereGeometry(6, 64, 64);
const coreMat = new THREE.MeshBasicMaterial({ color: 0x030305 });
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
planetGroup.add(coreMesh);

// 2. Glowing Wireframe Shell (The "Data Grid")
const wireGeo = new THREE.IcosahedronGeometry(6.1, 10);
const wireMat = new THREE.MeshBasicMaterial({ 
  color: 0x00f3ff, 
  wireframe: true, 
  transparent: true, 
  opacity: 0.1 
});
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
planetGroup.add(wireMesh);

// 3. Orbital Rings
const ringGeo = new THREE.TorusGeometry(8, 0.02, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x00ff41, transparent: true, opacity: 0.3 });
const ringMesh1 = new THREE.Mesh(ringGeo, ringMat);
ringMesh1.rotation.x = Math.PI / 2.2;
ringMesh1.rotation.y = 0.2;
planetGroup.add(ringMesh1);

const ringMesh2 = new THREE.Mesh(ringGeo, ringMat);
ringMesh2.rotation.x = Math.PI / 1.8;
ringMesh2.rotation.y = -0.2;
planetGroup.add(ringMesh2);

// 4. Calm Floating Atmosphere Particles
const particleCount = 500;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount * 3; i+=3) {
  // Distribute widely in the background
  pPos[i] = (Math.random() - 0.5) * 40;
  pPos[i+1] = (Math.random() - 0.5) * 40;
  pPos[i+2] = (Math.random() - 0.5) * 20 - 10; // keep them behind or slightly in front
}

pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const pMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.05,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending
});
const particleSystem = new THREE.Points(pGeo, pMat);
scene.add(particleSystem);


// Scroll-based parallax tracking
let scrollY = window.scrollY;
window.addEventListener('scroll', () => {
  scrollY = window.scrollY;
});

// Resize handler (Debounced for smooth mobile scrolling)
let resizeTimeout;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    updatePlanetPosition();
  }, 150);
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  // EXTREMELY SLOW, calm rotations to prevent dizziness
  planetGroup.rotation.y = elapsedTime * 0.02;
  wireMesh.rotation.z = elapsedTime * 0.01;
  
  ringMesh1.rotation.z = elapsedTime * 0.05;
  ringMesh2.rotation.z = -elapsedTime * 0.04;

  // Particles just drift gently upwards at a snail's pace
  const positions = pGeo.attributes.position.array;
  for(let i = 1; i < particleCount * 3; i+=3) {
    positions[i] += 0.005;
    if (positions[i] > 20) {
      positions[i] = -20;
    }
  }
  pGeo.attributes.position.needsUpdate = true;

  // Smooth scroll parallax for the background
  const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
  const scrollPercent = scrollY / maxScroll;
  
  // Target positions: Camera moves down (y goes from 0 to -4) and slightly zooms in (z from 10 to 8)
  const targetCameraY = -(scrollPercent * 4.0);
  const targetCameraZ = 10 - (scrollPercent * 2.0);

  // Smoothly interpolate (lerp) current position to target position
  camera.position.y += (targetCameraY - camera.position.y) * 0.05;
  camera.position.z += (targetCameraZ - camera.position.z) * 0.05;
  
  // Always look slightly above center so the planet stays beautifully framed
  camera.lookAt(0, 0, 0);

  composer.render();
}
animate();
