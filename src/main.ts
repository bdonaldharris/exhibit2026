import * as THREE from 'three';
import './style.css';
import { artifacts, characters, greeting, studioIntro } from './content';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div id="world"></div>
  <div class="grain"></div>
  <section id="title-screen" class="screen">
    <div class="title-copy">
      <div class="eyebrow"><span class="star">✳</span> A LITTLE WORLD WITH BIG STORIES</div>
      <h1>EXHIBIT<span>2026</span><i>✦</i></h1>
      <p class="subtitle">A Living Interactive Museum</p>
      <div class="title-rule"></div>
      <p class="intro">A year of ideas, people, and possibilities.<br>Come on in and look around.</p>
      <button id="begin" class="primary">BEGIN YOUR JOURNEY <span>↗</span></button>
      <p class="credit">A LITTLE UNIVERSE BY B DONALD HARRIS <span>✳</span> EST. 2026</p>
    </div>
    <div class="title-stamp"><span>COME<br>ON IN</span><b>↗</b></div>
    <div class="side-label">AN INTERACTIVE EXPERIENCE &nbsp; / &nbsp; VOL. 01</div>
  </section>
  <section id="select-screen" class="screen hidden">
    <div class="select-panel">
      <div class="eyebrow"><span class="star">✳</span> FIRST THINGS FIRST</div>
      <h2>Who's exploring<br><em>with us?</em></h2>
      <p>Pick your museum companion. There's a whole world waiting.</p>
      <div id="choices" class="choices"></div>
      <button id="enter" class="primary">LET'S EXPLORE <span>↗</span></button>
      <button id="back" class="text-button">← Back to the beginning</button>
    </div>
    <div class="select-note">YOUR ADVENTURE<br><strong>YOUR WAY.</strong> ✳</div>
  </section>
  <div id="hud" class="hidden">
    <div class="hud-brand"><span>✳</span> EXHIBIT <strong>2026</strong></div>
    <div class="location"><span class="location-dot"></span><div><small>NOW EXPLORING</small><b id="location-name">THE ATRIUM</b></div></div>
    <div class="controls"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows <b>MOVE</b></span><span><kbd>E</kbd> <b>INTERACT</b></span></div>
    <div id="prompt" class="prompt hidden"></div>
    <div class="mobile-controls" aria-label="Movement controls">
      <button data-key="ArrowUp" aria-label="Move up">↑</button><div><button data-key="ArrowLeft" aria-label="Move left">←</button><button data-key="ArrowDown" aria-label="Move down">↓</button><button data-key="ArrowRight" aria-label="Move right">→</button></div>
    </div>
    <button id="mobile-interact" class="mobile-interact" aria-label="Interact">✳</button>
  </div>
  <section id="dialogue" class="dialogue hidden" aria-live="polite">
    <div class="dialogue-avatar"><span>✳</span> B</div>
    <div class="dialogue-content"><div id="dialogue-name" class="dialogue-name">CHIBI B <span> / YOUR GUIDE</span></div><p id="dialogue-text"></p><div class="dialogue-actions"><button id="skip" class="text-button">SKIP</button><button id="next" class="next-button">CONTINUE <span>↗</span></button></div></div>
  </section>
`;

const el = (id: string) => document.getElementById(id)!;
const show = (id: string, visible: boolean) => el(id).classList.toggle('hidden', !visible);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdac9ad);
scene.fog = new THREE.Fog(0xdac9ad, 35, 75);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
el('world').appendChild(renderer.domElement);
const camera = new THREE.OrthographicCamera(-12, 12, 8, -8, 0.1, 100);
const ambient = new THREE.HemisphereLight(0xfff0d7, 0x768c98, 2.2);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xffe6c3, 3.2);
sun.position.set(-8, 18, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 0.5, far: 50 });
sun.shadow.bias = -0.0003;
scene.add(sun);

const mat = (color: THREE.ColorRepresentation, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
const materials = {
  cream: mat(0xf6e6c9), wall: mat(0xe5bd8d), dark: mat(0x263e48), wood: mat(0x996145),
  coral: mat(0xdf7059), teal: mat(0x497e7b), gold: mat(0xe5ae51), white: mat(0xfff3dc),
  green: mat(0x55836b), black: mat(0x252b32), studio: mat(0x354c56), pink: mat(0xd88879),
};
function box(parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, radius = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  if (radius) mesh.rotation.y = radius;
  return mesh;
}
function sphere(parent: THREE.Object3D, x: number, y: number, z: number, r: number, material: THREE.Material, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent: THREE.Object3D, x: number, y: number, z: number, top: number, bottom: number, height: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 20), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function label(parent: THREE.Object3D, text: string, x: number, y: number, z: number, width: number, height: number, background: string, color = '#fff2d6', size = 58) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = background; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${size}px Georgia`;
  text.split('\n').forEach((line, i, lines) => ctx.fillText(line, 512, 128 + (i - (lines.length - 1) / 2) * (size + 10)));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  plane.position.set(x, y, z);
  parent.add(plane);
  return plane;
}
function plant(parent: THREE.Object3D, x: number, z: number, scale = 1) {
  const group = new THREE.Group(); group.position.set(x, 0, z); group.scale.setScalar(scale); parent.add(group);
  cylinder(group, 0, 0.35, 0, 0.42, 0.3, 0.7, materials.coral);
  cylinder(group, 0, 0.72, 0, 0.35, 0.35, 0.08, materials.dark);
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7;
    const leaf = sphere(group, Math.cos(a) * 0.27, 1.1 + (i % 2) * 0.2, Math.sin(a) * 0.27, 0.37, i % 2 ? materials.teal : materials.green, 0.55, 1.4, 0.65);
    leaf.rotation.z = -Math.cos(a) * 0.65; leaf.rotation.x = Math.sin(a) * 0.65;
  }
}
function character(skin: number, hair: number, outfit: number, host = false) {
  const group = new THREE.Group();
  const body = new THREE.Group(); group.add(body);
  const skinMat = mat(skin); const hairMat = mat(hair); const outfitMat = mat(outfit);
  const legs = [new THREE.Group(), new THREE.Group()];
  legs.forEach((leg, i) => {
    leg.position.set(i ? 0.18 : -0.18, 0.5, 0);
    box(leg, 0, -0.22, 0, 0.25, 0.48, 0.29, materials.dark);
    sphere(leg, 0, -0.43, 0.07, 0.16, materials.black, 1, 0.55, 1.35);
    body.add(leg);
  });
  sphere(body, 0, 0.85, 0, 0.47, outfitMat, 1, 1.05, 0.7);
  sphere(body, -0.46, 0.87, 0, 0.16, outfitMat, 0.85, 1.55, 0.85);
  sphere(body, 0.46, 0.87, 0, 0.16, outfitMat, 0.85, 1.55, 0.85);
  sphere(body, -0.47, 0.65, 0, 0.13, skinMat);
  sphere(body, 0.47, 0.65, 0, 0.13, skinMat);
  sphere(body, 0, 1.62, 0, 0.55, skinMat, 1, 0.95, 0.95);
  sphere(body, 0, 1.94, -0.08, 0.54, hairMat, 1, 0.47, 0.93);
  sphere(body, -0.46, 1.68, 0, 0.1, skinMat);
  sphere(body, 0.46, 1.68, 0, 0.1, skinMat);
  sphere(body, -0.19, 1.65, 0.49, 0.052, materials.black, 0.8, 1.3, 0.5);
  sphere(body, 0.19, 1.65, 0.49, 0.052, materials.black, 0.8, 1.3, 0.5);
  sphere(body, 0, 1.47, 0.51, 0.07, materials.coral, 1, 0.35, 0.25);
  if (host) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.055, 8, 24, Math.PI), materials.dark);
    band.position.set(0, 1.68, 0); body.add(band);
    sphere(body, -0.56, 1.68, 0, 0.16, materials.gold, 0.55, 1, 1);
    sphere(body, 0.56, 1.68, 0, 0.16, materials.gold, 0.55, 1, 1);
    cylinder(body, 0.57, 0.67, 0.18, 0.12, 0.1, 0.25, materials.white);
  }
  return { group, body, legs };
}

const atrium = new THREE.Group(); const studio = new THREE.Group(); scene.add(atrium, studio);
box(atrium, 0, -0.35, 0, 20, 0.7, 15, materials.dark);
box(atrium, 0, 0, 0, 19.5, 0.12, 14.5, materials.cream);
for (let x = -9; x <= 9; x += 2) for (let z = -6; z <= 6; z += 2) box(atrium, x, 0.075, z, 1.94, 0.02, 1.94, (x + z) % 4 === 0 ? mat(0xf0dabb) : mat(0xf7e8ce));
box(atrium, 0, 2.1, -7, 19.5, 4.2, 0.35, materials.wall);
box(atrium, -9.65, 1.3, 0, 0.3, 2.6, 14, materials.wall);
box(atrium, 9.65, 1.3, 0, 0.3, 2.6, 14, materials.wall);
box(atrium, 0, 4.2, -6.9, 19.5, 0.25, 0.7, materials.dark);
label(atrium, 'THE 2026 COLLECTION', 0, 3.65, -6.77, 5, 0.45, '#e5bd8d', '#263e48', 60);
const doorData = [
  { x: -6, name: 'NOTABLEBIT', color: materials.teal },
  { x: 0, name: 'BIT VOICES', color: materials.coral },
  { x: 6, name: 'MORE STORIES', color: materials.teal },
];
doorData.forEach(({ x, name, color }, i) => {
  box(atrium, x, 1.55, -6.72, 3.5, 3.1, 0.25, materials.dark);
  box(atrium, x, 1.5, -6.55, 3.12, 2.8, 0.16, color);
  box(atrium, x, 1.25, -6.44, 2.45, 2.3, 0.1, i === 1 ? materials.dark : materials.wood);
  if (i === 1) {
    label(atrium, 'ON AIR', x, 1.8, -6.36, 1.45, 0.48, '#e7775e', '#fff4dc', 96);
    label(atrium, '✳', x, 0.95, -6.36, 0.5, 0.5, '#263e48', '#e7b65a', 150);
  } else label(atrium, 'COMING SOON', x, 1.35, -6.36, 1.85, 0.38, '#996145', '#f7e8ce', 70);
  label(atrium, name, x, 3.02, -6.33, 2.8, 0.45, '#263e48', '#fff3dc', 74);
});
for (const x of [-9, -3, 3, 9]) {
  box(atrium, x, 1.8, -6.4, 0.35, 3.6, 0.55, materials.cream);
  box(atrium, x, 0.22, -6.25, 0.65, 0.44, 0.8, materials.gold);
}
plant(atrium, -8.3, -4.5, 1.2); plant(atrium, 8.3, -4.5, 1.2);
plant(atrium, -8.3, 5, 0.9); plant(atrium, 8.3, 5, 0.9);
// The central rug and plinth make the atrium feel like a small, inhabited diorama.
cylinder(atrium, 0, 0.09, 0, 3.15, 3.15, 0.04, materials.teal);
cylinder(atrium, 0, 0.12, 0, 2.85, 2.85, 0.02, mat(0x6a9b91));
cylinder(atrium, 0, 0.15, 0, 1.05, 1.05, 0.05, materials.cream);
const centerpiece = new THREE.Group(); centerpiece.position.set(0, 0.2, 0); atrium.add(centerpiece);
cylinder(centerpiece, 0, 0.3, 0, 0.65, 0.8, 0.6, materials.coral);
const sculpture = new THREE.Mesh(new THREE.TorusKnotGeometry(0.37, 0.12, 90, 12), materials.gold);
sculpture.position.y = 1.2; sculpture.castShadow = true; centerpiece.add(sculpture);
for (const x of [-5.5, 5.5]) {
  box(atrium, x, 0.45, 1.7, 2.6, 0.25, 0.85, materials.wood);
  box(atrium, x - 0.95, 0.23, 1.7, 0.18, 0.46, 0.65, materials.dark);
  box(atrium, x + 0.95, 0.23, 1.7, 0.18, 0.46, 0.65, materials.dark);
}
label(atrium, 'WELCOME IN  ✳', 0, 0.8, 7.15, 3.8, 0.55, '#263e48', '#fff3dc', 80).rotation.y = Math.PI;

box(studio, 0, -0.35, 0, 17.5, 0.7, 12, materials.dark);
box(studio, 0, 0, 0, 17, 0.12, 11.5, mat(0xc58b66));
for (let x = -8; x <= 8; x += 1) box(studio, x, 0.07, 0, 0.025, 0.01, 11.5, mat(0xae7658));
box(studio, 0, 2.65, -5.7, 17.5, 5.3, 0.35, materials.studio);
box(studio, -8.55, 1.5, 0, 0.35, 3, 11.5, materials.studio);
box(studio, 8.55, 1.5, 0, 0.35, 3, 11.5, materials.studio);
box(studio, 0, 5.3, -5.5, 17.5, 0.25, 0.65, materials.gold);
for (const x of [-7.3, -6.7, -6.1, -5.5, 5.5, 6.1, 6.7, 7.3]) {
  box(studio, x, 2.6, -5.45, 0.38, 3.8, 0.2, x > 0 ? materials.teal : materials.wood);
}
label(studio, 'BIT VOICES', 0, 4.2, -5.46, 5, 0.75, '#354c56', '#f8e9ca', 110);
label(studio, '●  ON AIR', 0, 3.25, -5.45, 2.15, 0.5, '#d95849', '#fff5df', 100);
const recordingLight = new THREE.PointLight(0xff795a, 8, 5);
recordingLight.position.set(0, 3.2, -4.8); studio.add(recordingLight);
for (const x of [-3.6, 3.6]) {
  box(studio, x, 2.3, -5.38, 1.6, 1.7, 0.18, materials.wood);
  box(studio, x, 2.3, -5.26, 1.35, 1.45, 0.08, materials.cream);
  sphere(studio, x, 2.45, -5.17, 0.3, materials.coral);
  sphere(studio, x, 1.96, -5.17, 0.45, materials.teal, 1, 0.65, 0.15);
}
// Recording desk, microphones, monitors, and console.
box(studio, 0, 1.05, -2.35, 5.5, 0.28, 1.7, materials.wood);
for (const x of [-2.2, 2.2]) box(studio, x, 0.52, -2.35, 0.25, 1.05, 1.3, materials.dark);
for (const x of [-1.4, 1.4]) {
  cylinder(studio, x, 1.26, -2.3, 0.25, 0.25, 0.08, materials.black);
  cylinder(studio, x, 1.55, -2.3, 0.045, 0.045, 0.6, materials.dark);
  const mic = cylinder(studio, x, 1.9, -2.3, 0.13, 0.13, 0.36, materials.black); mic.rotation.z = 0.2;
  box(studio, x * 2.6, 1, -4.2, 0.85, 1.3, 0.65, materials.black);
  sphere(studio, x * 2.6, 1.05, -3.86, 0.26, materials.teal, 1, 1, 0.15);
}
const headphones = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 8, 24, Math.PI), materials.black);
headphones.position.set(2.15, 1.22, -2.35); headphones.rotation.x = -Math.PI / 2; studio.add(headphones);
sphere(studio, 1.9, 1.25, -2.35, 0.09, materials.black);
sphere(studio, 2.4, 1.25, -2.35, 0.09, materials.black);
box(studio, 0, 1.25, -2.2, 1.15, 0.13, 0.8, materials.dark);
for (let x = -0.4; x <= 0.4; x += 0.2) for (let z = -2.45; z <= -1.95; z += 0.22) sphere(studio, x, 1.34, z, 0.045, materials.gold);
const meters: THREE.Mesh[] = [];
box(studio, 5.6, 0.65, -3, 2.25, 1.3, 1.2, materials.dark);
box(studio, 5.6, 1.35, -3, 2.05, 0.15, 1.05, materials.wood);
for (let i = 0; i < 8; i++) {
  const meter = box(studio, 4.85 + i * 0.21, 1.5, -2.85, 0.12, 0.15, 0.16, i > 5 ? materials.coral : materials.gold);
  meters.push(meter);
}
plant(studio, -7.5, -3.8, 0.95); plant(studio, 7.5, 3.5, 0.85);
label(studio, '←  BACK TO THE ATRIUM', 0, 0.55, 5.72, 4.7, 0.55, '#263e48', '#fff3dc', 65).rotation.y = Math.PI;
studio.visible = false;

let player = character(characters[0].skin, characters[0].hair, characters[0].outfit);
const host = character(0x75412f, 0x211c22, 0xe7ab54, true);
scene.add(player.group, host.group);
player.group.position.set(1.7, 0.12, 4.4); host.group.position.set(-1.3, 0.12, 3.3);
let selected = 0;
const choices = el('choices');
function renderChoices() {
  choices.innerHTML = characters.map((c, i) => `<button class="choice ${i === selected ? 'selected' : ''}" data-choice="${i}" aria-pressed="${i === selected}" style="--accent:${c.accent};--skin:#${c.skin.toString(16)};--hair:#${c.hair.toString(16)};--outfit:#${c.outfit.toString(16)}"><span class="choice-check">${i === selected ? '✳' : '○'}</span><span class="avatar-art"><span class="avatar-hair"></span><span class="avatar-face"><i>• &nbsp; •</i></span><span class="avatar-body"></span></span><strong>${c.name}</strong><small>${c.description}</small></button>`).join('');
  choices.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(button => button.addEventListener('click', () => {
    selected = Number(button.dataset.choice);
    scene.remove(player.group);
    const c = characters[selected]; player = character(c.skin, c.hair, c.outfit);
    player.group.position.set(1.7, 0.12, 4.4); scene.add(player.group);
    renderChoices();
  }));
}
renderChoices();

type Mode = 'title' | 'select' | 'atrium' | 'studio';
let mode: Mode = 'title';
let dialogueLines: string[] = []; let dialogueIndex = 0;
const keys = new Set<string>();
function openDialogue(name: string, lines: string[], guide = false) {
  keys.clear(); dialogueLines = lines; dialogueIndex = 0;
  el('dialogue-name').innerHTML = guide ? 'CHIBI B <span> / YOUR GUIDE</span>' : name;
  el('dialogue-text').textContent = lines[0];
  show('dialogue', true); show('prompt', false);
}
function closeDialogue() { show('dialogue', false); dialogueLines = []; }
function advanceDialogue() {
  if (++dialogueIndex >= dialogueLines.length) { closeDialogue(); return; }
  el('dialogue-text').textContent = dialogueLines[dialogueIndex];
}
el('begin').addEventListener('click', () => { mode = 'select'; show('title-screen', false); show('select-screen', true); });
el('back').addEventListener('click', () => { mode = 'title'; show('select-screen', false); show('title-screen', true); });
el('enter').addEventListener('click', () => {
  mode = 'atrium'; show('select-screen', false); show('hud', true);
  openDialogue('CHIBI B', greeting, true);
});
el('skip').addEventListener('click', closeDialogue);
el('next').addEventListener('click', advanceDialogue);

type Interaction = { x: number; z: number; radius: number; prompt: string; action: () => void };
function changeRoom(next: 'atrium' | 'studio') {
  mode = next; keys.clear();
  atrium.visible = next === 'atrium'; studio.visible = next === 'studio';
  player.group.position.set(next === 'studio' ? 0 : 0, 0.12, next === 'studio' ? 3.6 : -4.4);
  host.group.position.set(-1.3, 0.12, next === 'studio' ? 4.3 : -3.6);
  el('location-name').textContent = next === 'atrium' ? 'THE ATRIUM' : 'BIT VOICES STUDIO';
  if (next === 'studio') openDialogue('CHIBI B', studioIntro, true);
}
const atriumInteractions: Interaction[] = [
  { x: 0, z: -5.4, radius: 2, prompt: 'ENTER BIT VOICES STUDIO', action: () => changeRoom('studio') },
  { x: -6, z: -5.4, radius: 1.8, prompt: 'NOTABLEBIT · COMING SOON', action: () => openDialogue('COMING SOON', ['This part of the museum is still taking shape. Check back for more stories.']) },
  { x: 6, z: -5.4, radius: 1.8, prompt: 'MORE STORIES · COMING SOON', action: () => openDialogue('COMING SOON', ['More rooms and stories are on their way. For now, come visit BIT Voices!']) },
];
const studioInteractions: Interaction[] = [
  { x: 0, z: 4.9, radius: 1.7, prompt: 'RETURN TO THE ATRIUM', action: () => changeRoom('atrium') },
  { x: -1.4, z: -1.5, radius: 1.65, prompt: 'EXPLORE THE MICROPHONE', action: () => openDialogue(artifacts.microphone.title, [artifacts.microphone.text]) },
  { x: 5.6, z: -1.8, radius: 1.8, prompt: 'EXPLORE THE MIXING DESK', action: () => openDialogue(artifacts.console.title, [artifacts.console.text]) },
  { x: 3.6, z: -4.1, radius: 1.8, prompt: 'EXPLORE THE GUEST WALL', action: () => openDialogue(artifacts.portraits.title, [artifacts.portraits.text]) },
];
let nearby: Interaction | undefined;
function interact() {
  if (dialogueLines.length) { advanceDialogue(); return; }
  nearby?.action();
}
window.addEventListener('keydown', event => {
  if ((event.key === ' ' || event.key === 'Enter') && event.target instanceof HTMLElement && event.target.closest('button')) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(event.key)) event.preventDefault();
  if (event.repeat && ['e', 'Enter', 'Escape'].includes(event.key)) return;
  if (event.key === 'Escape') { if (dialogueLines.length) closeDialogue(); return; }
  if ((event.key.toLowerCase() === 'e' || event.key === 'Enter') && (mode === 'atrium' || mode === 'studio')) { interact(); return; }
  keys.add(event.key.toLowerCase());
});
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(button => {
  const key = button.dataset.key!.toLowerCase();
  button.addEventListener('pointerdown', event => { button.setPointerCapture(event.pointerId); keys.add(key); });
  button.addEventListener('pointerup', () => keys.delete(key));
  button.addEventListener('pointercancel', () => keys.delete(key));
  button.addEventListener('lostpointercapture', () => keys.delete(key));
  button.addEventListener('click', event => {
    if (event.detail === 0) {
      keys.add(key);
      window.setTimeout(() => keys.delete(key), 120);
    }
  });
});
el('mobile-interact').addEventListener('click', interact);

let lastFrame = performance.now();
let time = 0;
const cameraTarget = new THREE.Vector3();
const lookTarget = new THREE.Vector3();
function resize() {
  const aspect = window.innerWidth / window.innerHeight;
  const size = window.innerWidth < 700 ? 11 : 9;
  camera.left = -size * aspect; camera.right = size * aspect; camera.top = size; camera.bottom = -size;
  camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize); resize();
camera.position.set(13, 17, 23);
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now; time += dt;
  const playing = mode === 'atrium' || mode === 'studio';
  let moving = false;
  if (playing && !dialogueLines.length) {
    const dx = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const dz = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    const direction = new THREE.Vector3(dx, 0, dz);
    if (direction.lengthSq()) {
      direction.normalize(); moving = true;
      const next = player.group.position.clone().addScaledVector(direction, dt * 4);
      next.x = THREE.MathUtils.clamp(next.x, mode === 'atrium' ? -9 : -8, mode === 'atrium' ? 9 : 8);
      next.z = THREE.MathUtils.clamp(next.z, mode === 'atrium' ? -6 : -5, mode === 'atrium' ? 6.5 : 5);
      const blocked = mode === 'atrium'
        ? Math.hypot(next.x, next.z) < 1.15 || (Math.abs(next.x) > 4 && Math.abs(next.x) < 7 && Math.abs(next.z - 1.7) < 0.65)
        : (Math.abs(next.x) < 2.9 && next.z > -3.4 && next.z < -1.45) || (next.x > 4.3 && next.x < 6.9 && next.z > -3.8 && next.z < -2.25);
      if (!blocked) player.group.position.copy(next);
      player.group.rotation.y = Math.atan2(direction.x, direction.z);
    }
    const interactions = mode === 'atrium' ? atriumInteractions : studioInteractions;
    nearby = interactions.filter(item => Math.hypot(player.group.position.x - item.x, player.group.position.z - item.z) < item.radius)
      .sort((a, b) => Math.hypot(player.group.position.x - a.x, player.group.position.z - a.z) - Math.hypot(player.group.position.x - b.x, player.group.position.z - b.z))[0];
    show('prompt', !!nearby);
    if (nearby) el('prompt').innerHTML = `<span>E</span> ${nearby.prompt}`;
  }
  const swing = moving ? Math.sin(time * 11) * 0.6 : 0;
  player.legs[0].rotation.x = swing; player.legs[1].rotation.x = -swing;
  player.body.position.y = moving ? Math.abs(Math.sin(time * 11)) * 0.08 : Math.sin(time * 2) * 0.025;
  if (playing) {
    const offset = new THREE.Vector3(-1.25, 0, 1.15);
    const destination = player.group.position.clone().add(offset);
    const distance = host.group.position.distanceTo(destination);
    if (distance > 0.45) {
      const step = destination.clone().sub(host.group.position).setY(0);
      host.group.rotation.y = Math.atan2(step.x, step.z);
      host.group.position.addScaledVector(step.normalize(), Math.min(dt * 3.3, distance - 0.45));
    }
    host.legs[0].rotation.x = distance > 0.45 ? Math.sin(time * 10) * 0.45 : 0;
    host.legs[1].rotation.x = -host.legs[0].rotation.x;
  }
  host.body.position.y = Math.sin(time * 2.4) * 0.025;
  sculpture.rotation.y += dt * 0.5; sculpture.rotation.z = Math.sin(time * 0.8) * 0.12;
  meters.forEach((meter, i) => { meter.scale.y = 0.6 + Math.abs(Math.sin(time * (3 + i * 0.3) + i)) * 2; });
  const focus = playing ? player.group.position : new THREE.Vector3(0, 0, 0);
  const portrait = window.innerHeight > window.innerWidth;
  const focusX = portrait ? focus.x : focus.x * (mode === 'studio' ? 0.15 : 0.55);
  const focusZ = portrait ? focus.z : focus.z * (mode === 'studio' ? 0.25 : 0.55);
  const targetPosition = mode === 'studio'
    ? new THREE.Vector3(focusX, 8, focusZ + 18)
    : new THREE.Vector3(focusX + 10, 16, focusZ + 18);
  const followRate = portrait ? 8 : 2;
  camera.position.lerp(targetPosition, 1 - Math.exp(-dt * followRate));
  camera.zoom = THREE.MathUtils.lerp(camera.zoom, mode === 'studio' ? 1.35 : 1, 1 - Math.exp(-dt * 2));
  camera.updateProjectionMatrix();
  cameraTarget.set(focusX, 0.8, focusZ);
  lookTarget.lerp(cameraTarget, 1 - Math.exp(-dt * (portrait ? 8 : 3)));
  camera.lookAt(lookTarget);
  renderer.render(scene, camera);
}
animate();
