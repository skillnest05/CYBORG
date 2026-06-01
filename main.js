import './style.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import gsap from 'gsap';

// --------------------------------------------------------
// HAMBURGER MENU LOGIC
// --------------------------------------------------------
const hamburger = document.getElementById('hamburger-menu');
const navMenu = document.getElementById('nav-menu');
const navLinksDOM = document.querySelectorAll('.nav-link');

if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  navLinksDOM.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });
}

// Setup Three.js Scene
const container = document.getElementById('webgl-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030305, 0.0015);

// Camera setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 15);

// Renderer setup
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.ReinhardToneMapping;
container.appendChild(renderer.domElement);

// Post-processing (Bloom)
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5, // strength
  0.4, // radius
  0.85 // threshold
);
const outputPass = new OutputPass();

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);
composer.addPass(outputPass);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0x00f3ff, 2, 50);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

const redLight = new THREE.PointLight(0xff003c, 2, 50);
redLight.position.set(-5, -5, 5);
scene.add(redLight);

// Load Texture
const textureLoader = new THREE.TextureLoader();
const cyborgTexture = textureLoader.load('/texture.png');
cyborgTexture.wrapS = THREE.RepeatWrapping;
cyborgTexture.wrapT = THREE.RepeatWrapping;
cyborgTexture.repeat.set(2, 2);

// Central Object (Cyborg Core)
const coreGeometry = new THREE.IcosahedronGeometry(4, 1);
const coreMaterial = new THREE.MeshStandardMaterial({
  map: cyborgTexture,
  color: 0x00f3ff,
  emissive: 0x0055ff,
  emissiveIntensity: 0.2,
  wireframe: false,
  roughness: 0.1,
  metalness: 0.8
});
const core = new THREE.Mesh(coreGeometry, coreMaterial);
scene.add(core);

// Wireframe Shell
const shellGeometry = new THREE.IcosahedronGeometry(4.5, 2);
const shellMaterial = new THREE.MeshBasicMaterial({
  color: 0x00f3ff,
  wireframe: true,
  transparent: true,
  opacity: 0.1
});
const shell = new THREE.Mesh(shellGeometry, shellMaterial);
scene.add(shell);

// Particles (Data Stream)
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);
for(let i = 0; i < particlesCount * 3; i++) {
  posArray[i] = (Math.random() - 0.5) * 50;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particlesMaterial = new THREE.PointsMaterial({
  size: 0.05,
  color: 0x00ff41,
  transparent: true,
  opacity: 0.8,
  blending: THREE.AdditiveBlending
});
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// Mouse interaction (Parallax)
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX - windowHalfX);
  mouseY = (event.clientY - windowHalfY);
});

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop Variables
const clock = new THREE.Clock();
let originalParticleSpeed = 0.005; // Much slower atom speed
let currentParticleSpeed = originalParticleSpeed;

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  // Normal Rotation
  core.rotation.y = elapsedTime * 0.2;
  core.rotation.x = elapsedTime * 0.1;
  shell.rotation.y = elapsedTime * -0.15;
  shell.rotation.x = elapsedTime * -0.1;

  // Animate particles
  particlesMesh.rotation.y += currentParticleSpeed;
  
  // Parallax effect
  targetX = mouseX * 0.001;
  targetY = mouseY * 0.001;
  
  // Floating effect
  core.position.y = Math.sin(elapsedTime) * 0.5;
  shell.position.y = Math.sin(elapsedTime) * 0.5;
  
  // Render
  composer.render();
}
animate();

// Glitch text effect randomness via JS
const glitchElement = document.querySelector('.glitch');
if(glitchElement) {
  setInterval(() => {
    if (Math.random() > 0.95) {
      glitchElement.style.animationDuration = Math.random() * 0.5 + 's';
    } else {
      glitchElement.style.animationDuration = '500ms';
    }
  }, 100);
}

// ----------------------------------------------------
// Scroll-based 3D Camera Transitions (Scrollytelling)
// ----------------------------------------------------

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const scrollFraction = scrollY / maxScroll; // 0 to 1

  // Interpolate Camera Position
  // Start: (0, 0, 15) -> Middle (Upgrades): (6, 2, 8) -> End (Link): (0, -2, 6)
  
  let newX = 0;
  let newY = 0;
  let newZ = 15;
  let sceneRotX = 0;
  let sceneRotY = 0;

  if (scrollFraction < 0.5) {
    // Transition from Home to Upgrades
    const t = scrollFraction / 0.5;
    newX = 0 + (6 * t);
    newY = 0 + (2 * t);
    newZ = 15 + (-7 * t);
    sceneRotY = 0.5 * t;
  } else {
    // Transition from Upgrades to Link
    const t = (scrollFraction - 0.5) / 0.5;
    newX = 6 + (-6 * t);
    newY = 2 + (-4 * t);
    newZ = 8 + (-2 * t);
    sceneRotX = -0.5 * t;
    sceneRotY = 0.5 - (0.5 * t);
  }

  gsap.to(camera.position, { x: newX, y: newY, z: newZ, duration: 0.5, overwrite: 'auto' });
  gsap.to(scene.rotation, { x: sceneRotX, y: sceneRotY, z: 0, duration: 0.5, overwrite: 'auto' });
});

// Update active navbar links based on scroll
const sections = document.querySelectorAll('.page-section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    if (window.scrollY >= sectionTop - 200) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});

// ----------------------------------------------------
// Form Submission Animation
// ----------------------------------------------------
const transmitForm = document.getElementById('transmit-form');
const transferOverlay = document.getElementById('transfer-overlay');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPercent = document.getElementById('progress-percent');
const progressContainer = document.getElementById('progress-container');
const successMessage = document.getElementById('success-message');

if (transmitForm) {
  transmitForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Smooth fade out of form
    transmitForm.style.opacity = '0';
    
    setTimeout(() => {
      transmitForm.style.display = 'none';
      transferOverlay.classList.remove('hidden');
      
      // Animate progress bar from 0 to 100
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 5) + 1; // random bumps
        if(progress > 100) progress = 100;
        
        progressBarFill.style.width = progress + '%';
        progressPercent.innerText = progress + '%';
        
        if (progress === 100) {
          clearInterval(interval);
          setTimeout(() => {
            progressContainer.classList.add('hidden');
            progressContainer.style.display = 'none';
            successMessage.classList.remove('hidden');
            
            // Smoothly open dashboard after showing success
            setTimeout(() => {
              const overlay = document.getElementById('page-transition-overlay');
              gsap.to(overlay, { opacity: 1, duration: 1, ease: "power2.inOut", onComplete: () => {
                window.location.href = '/dashboard.html';
              }});
            }, 1500);

          }, 500);
        }
      }, 100);
      
    }, 500);
  });
}
