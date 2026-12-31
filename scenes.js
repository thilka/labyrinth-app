// The sceneries. Levels take turns through SCENES (at the end of this file); each entry brings its
// own landscape, hero, enemies, sounds and texts. The rules are the same everywhere.
//
// Drawing happens in cells: 1 is the width of a path. Figures are drawn around (0, 0), look to the
// right and should stay within about 0.4 in every direction.
//   turns: true   seen from above, turns in all four directions (shark, spaceship, police car)
//   turns: false  seen from the side, stays upright and only looks left or right (people, animals);
//                 stands on the ground with a shadow, unless it also has floats: true
"use strict";

/* ---------- Drawing helpers ---------- */
const INK = "#1b2430"; // dark outline, keeps figures visible on every ground
function circle(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function oval(c, x, y, rx, ry, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function box(c, x, y, w, h, r, color) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function halfOval(c, x, y, rx, ry, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.fill(); }
function polygon(c, color, ...points) {
  c.fillStyle = color; c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fill();
}
function line(c, color, width, ...points) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
function inkedLine(c, color, width, ...points) { line(c, INK, width + 0.035, ...points); line(c, color, width, ...points); }
const random = (from, to) => from + Math.random() * (to - from);
const pickOne = list => list[Math.floor(Math.random() * list.length)];

/* ---------- Landscape helpers ---------- */
function strokeWalls(c, walls, width, color, offset = 0) {
  c.lineWidth = width; c.strokeStyle = color; c.lineCap = "round"; c.beginPath();
  for (const [x1, y1, x2, y2] of walls) { c.moveTo(x1, y1 + offset); c.lineTo(x2, y2 + offset); }
  c.stroke();
}
// Calls paint(x, y, horizontal) at evenly spaced points along every wall.
function alongWalls(walls, count, paint, jitter = 0) {
  for (const [x1, y1, x2, y2] of walls) for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    paint(x1 + (x2 - x1) * t + random(-jitter, jitter), y1 + (y2 - y1) * t + random(-jitter, jitter), y1 === y2);
  }
}
function scatter(maze, perCell, paint) {
  for (let i = 0; i < maze.width * maze.height * perCell; i++) paint(Math.random() * maze.width, Math.random() * maze.height);
}
// Moving things in the background: calls paint(x, y, i) for things that drift up (speed < 0) or down.
function drift(maze, time, count, speed, paint) {
  for (let i = 0; i < count; i++) {
    const way = time * speed * (0.7 + (i % 4) * 0.25) + i * 1.7;
    paint(((i * 0.618) % 1) * maze.width + Math.sin(time + i) * 0.15, ((way % maze.height) + maze.height) % maze.height, i);
  }
}

/* ---------- People ---------- */
// The body all people share. The scenes add hats, bags and so on.
function person(c, { time, moving, shirt, trousers, hair, skin = "#f4c9a0", walks = true }) {
  const stride = moving && walks ? Math.sin(time * 12) * 0.09 : 0.045;
  for (const s of [stride, -stride]) {
    inkedLine(c, trousers, 0.07, [0, 0.13], [s, 0.31]);
    oval(c, s + 0.03, 0.34, 0.065, 0.035, INK);
  }
  box(c, -0.14, -0.1, 0.28, 0.28, 0.08, INK);
  box(c, -0.12, -0.08, 0.24, 0.24, 0.06, shirt);
  circle(c, 0.02, -0.2, 0.155, INK);
  circle(c, 0.02, -0.2, 0.135, skin);
  if (hair) { halfOval(c, 0.01, -0.21, 0.14, 0.135, hair); box(c, -0.13, -0.23, 0.08, 0.11, 0.03, hair); }
  circle(c, 0.09, -0.185, 0.021, INK);
  line(c, INK, 0.016, [0.075, -0.125], [0.115, -0.135]);
}
function arm(c, sleeve, x, y, skin = "#f4c9a0") { inkedLine(c, sleeve, 0.055, [-0.01, -0.02], [x, y]); circle(c, x, y, 0.036, skin); }

/* ---------- Coral reef ---------- */
function drawDiver(c, { color, time, moving }) {
  const kick = Math.sin(time * (moving ? 13 : 3)) * 0.06;
  for (const [y, k] of [[-0.05, kick], [0.07, -kick]]) { // legs and fins
    line(c, "#10283a", 0.08, [-0.08, y], [-0.23, y + k]);
    polygon(c, color, [-0.22, y + k - 0.03], [-0.38, y + k * 1.8 - 0.07], [-0.38, y + k * 1.8 + 0.07], [-0.22, y + k + 0.03]);
  }
  oval(c, -0.02, -0.13, 0.14, 0.06, "#dfe9ee"); // air tank
  oval(c, 0, 0.01, 0.18, 0.11, "#10283a");
  oval(c, 0.01, 0.01, 0.13, 0.075, color);
  circle(c, 0.2, 0, 0.12, "#10283a");
  circle(c, 0.21, 0.005, 0.095, "#ffd2a8");
  box(c, 0.2, -0.075, 0.12, 0.11, 0.03, color); // mask
  box(c, 0.225, -0.055, 0.08, 0.07, 0.02, "#d8f6ff");
  circle(c, 0.275, -0.02, 0.018, "#10283a");
}
function drawShark(c, { time }) {
  const wag = Math.sin(time * 8) * 0.05;
  polygon(c, "#5d7384", [-0.2, 0], [-0.4, -0.16 + wag], [-0.33, wag], [-0.4, 0.13 + wag]);
  polygon(c, "#5d7384", [-0.08, -0.1], [-0.05, -0.29], [0.09, -0.1]);
  oval(c, 0.03, 0, 0.33, 0.145, "#7d95a6");
  oval(c, 0.05, 0.06, 0.26, 0.075, "#eef5f8");
  polygon(c, "#5d7384", [0, 0.05], [-0.1, 0.2], [0.09, 0.07]);
  polygon(c, "#7a1f2e", [0.31, 0.03], [0.16, 0.05], [0.24, 0.1]);
  polygon(c, "#fff", [0.28, 0.036], [0.24, 0.043], [0.255, 0.075]);
  polygon(c, "#fff", [0.23, 0.044], [0.19, 0.049], [0.215, 0.075]);
  circle(c, 0.2, -0.045, 0.032, "#fff");
  circle(c, 0.21, -0.04, 0.018, "#111");
  line(c, "#33454f", 0.022, [0.15, -0.1], [0.24, -0.07]);
}
function drawJellyfish(c, { time }) {
  const pulse = Math.sin(time * 5) * 0.025;
  c.strokeStyle = "#d9b8ff"; c.lineWidth = 0.04; c.lineCap = "round";
  for (let i = -2; i <= 2; i++) { // tentacles
    c.beginPath(); c.moveTo(i * 0.09, 0);
    c.quadraticCurveTo(i * 0.09 + Math.sin(time * 5 + i) * 0.08, 0.15, i * 0.1 + Math.sin(time * 5 + i + 1) * 0.04, 0.3);
    c.stroke();
  }
  c.fillStyle = "#b388f5"; c.strokeStyle = "#f1e4ff"; c.lineWidth = 0.03;
  c.beginPath(); c.ellipse(0, 0.02, 0.27 + pulse, 0.29 - pulse, 0, Math.PI, 0); c.quadraticCurveTo(0, 0.1, -0.27 - pulse, 0.02); c.fill(); c.stroke();
  for (const x of [-0.09, 0.09]) { circle(c, x, -0.07, 0.04, "#fff"); circle(c, x, -0.06, 0.022, "#2a1245"); }
}
function paintCoral(c, walls) {
  strokeWalls(c, walls, 0.25, "rgba(2,25,45,.45)", 0.06);
  strokeWalls(c, walls, 0.2, "#a83262");
  // The color changes in large patches across the reef.
  const palettes = [["#ff7a8a", "#ffb3b0"], ["#ff935c", "#ffc79a"], ["#e667a8", "#ffa9d3"]];
  alongWalls(walls, 6, (x, y) => {
    const r = random(0.06, 0.105);
    const [base, highlight] = palettes[Math.floor((Math.sin(x * 0.7) + Math.cos(y * 0.6 + x * 0.3) + 2) * 0.74) % 3];
    circle(c, x, y, r, base);
    circle(c, x - r * 0.3, y - r * 0.35, r * 0.35, highlight);
  }, 0.04);
}

/* ---------- Jungle ---------- */
function drawExplorer(c, { color, time, moving }) {
  box(c, -0.27, -0.1, 0.17, 0.25, 0.05, INK); box(c, -0.25, -0.08, 0.13, 0.21, 0.04, "#8a5a30"); // backpack
  person(c, { time, moving, shirt: color, trousers: "#8b7a4a" });
  arm(c, color, 0.13, 0.09);
  oval(c, 0.03, -0.265, 0.225, 0.052, INK); halfOval(c, 0.02, -0.27, 0.15, 0.15, INK); // sun helmet
  halfOval(c, 0.02, -0.275, 0.13, 0.125, "#f3e3b5"); oval(c, 0.03, -0.268, 0.2, 0.033, "#e3cd92");
}
// Gorillas and yetis
function drawBeast(c, { time, fur, chest, face, armsUp, fangs }) {
  const sway = Math.sin(time * 7) * 0.04;
  for (const s of [-1, 1]) {
    oval(c, s * 0.12, 0.33, 0.1, 0.055, INK); oval(c, s * 0.12, 0.325, 0.08, 0.04, fur);
    const hand = armsUp ? [s * 0.33, -0.2 + s * sway] : [s * 0.33, 0.24 + s * sway];
    inkedLine(c, fur, 0.13, [s * 0.18, -0.02], [s * 0.31, 0.06], hand);
  }
  oval(c, 0, 0.09, 0.26, 0.26, INK); oval(c, 0, 0.09, 0.24, 0.24, fur); oval(c, 0, 0.12, 0.15, 0.16, chest);
  circle(c, 0, -0.18, 0.195, INK); circle(c, 0, -0.18, 0.175, fur);
  oval(c, 0.02, -0.15, 0.125, 0.115, face);
  for (const x of [-0.035, 0.075]) { circle(c, x, -0.19, 0.032, "#fff"); circle(c, x + 0.008, -0.185, 0.018, INK); }
  line(c, INK, 0.025, [-0.085, -0.25], [-0.01, -0.225]); line(c, INK, 0.025, [0.125, -0.25], [0.05, -0.225]);
  box(c, -0.045, -0.115, 0.13, 0.055, 0.025, "#5a1f28");
  if (fangs) for (const x of [-0.03, 0.045]) polygon(c, "#fff", [x, -0.115], [x + 0.03, -0.115], [x + 0.015, -0.075]);
}
// Tiger, dog and cat. ears: "round", "pointed" or "floppy"
function drawFourLegged(c, { time, moving, fur, belly = "#fff3df", ears, stripes, fangs }) {
  const stride = moving ? Math.sin(time * 11) * 0.06 : 0.02;
  for (const [width, color] of [[0.085, INK], [0.05, fur]]) { // tail
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round";
    c.beginPath(); c.moveTo(-0.24, 0.02); c.quadraticCurveTo(-0.42, 0, -0.35, -0.2 + stride); c.stroke();
  }
  for (const [x, s] of [[-0.19, stride], [-0.1, -stride], [0.1, stride], [0.18, -stride]]) inkedLine(c, fur, 0.065, [x, 0.12], [x + s, 0.3]);
  oval(c, -0.03, 0.05, 0.28, 0.155, INK); oval(c, -0.03, 0.05, 0.26, 0.135, fur);
  oval(c, -0.02, 0.125, 0.19, 0.055, belly);
  if (stripes) for (const x of [-0.2, -0.11, -0.02, 0.07]) line(c, stripes, 0.028, [x, -0.07], [x + 0.025, 0.05]);
  for (const x of [0.12, 0.32]) {
    if (ears === "round") { circle(c, x + (x < 0.2 ? 0.01 : -0.01), -0.2, 0.06, INK); circle(c, x + (x < 0.2 ? 0.01 : -0.01), -0.2, 0.038, fur); }
    if (ears === "pointed") { polygon(c, INK, [x - 0.075, -0.14], [x, -0.35], [x + 0.075, -0.14]); polygon(c, fur, [x - 0.045, -0.15], [x, -0.3], [x + 0.045, -0.15]); }
  }
  circle(c, 0.22, -0.09, 0.165, INK); circle(c, 0.22, -0.09, 0.145, fur);
  if (ears === "floppy") for (const x of [0.09, 0.35]) { oval(c, x, -0.08, 0.06, 0.12, INK); oval(c, x, -0.08, 0.04, 0.1, "#5a3a22"); }
  oval(c, 0.25, -0.03, 0.095, 0.065, belly);
  for (const x of [0.17, 0.285]) { circle(c, x, -0.12, 0.032, "#fff"); circle(c, x + 0.008, -0.115, 0.018, INK); }
  line(c, INK, 0.02, [0.13, -0.18], [0.195, -0.155]); line(c, INK, 0.02, [0.33, -0.18], [0.265, -0.155]);
  circle(c, 0.265, -0.06, 0.024, INK);
  line(c, INK, 0.016, [0.19, -0.015], [0.33, -0.015]);
  if (fangs) for (const x of [0.21, 0.28]) polygon(c, "#fff", [x, -0.012], [x + 0.03, -0.012], [x + 0.015, 0.03]);
}
function paintBushes(c, walls) {
  strokeWalls(c, walls, 0.28, "rgba(50,28,8,.4)", 0.07);
  strokeWalls(c, walls, 0.22, "#17502a");
  alongWalls(walls, 9, (x, y) => {
    c.save(); c.translate(x, y); c.rotate(random(0, 6.3));
    const r = random(0.085, 0.125);
    oval(c, 0, 0, r, r * 0.55, pickOne(["#1f7a3a", "#2c9447", "#48b058", "#176331"]));
    line(c, "rgba(220,255,190,.35)", 0.012, [-r * 0.7, 0], [r * 0.7, 0]);
    c.restore();
  }, 0.06);
  alongWalls(walls, 1, (x, y) => {
    if (Math.random() > 0.22) return;
    const color = pickOne(["#ff5f7e", "#ffd84d", "#ff8ad1"]);
    for (let i = 0; i < 5; i++) circle(c, x + Math.cos(i * 1.257) * 0.05, y + Math.sin(i * 1.257) * 0.05, 0.036, color);
    circle(c, x, y, 0.03, "#fff6c8");
  }, 0.1);
}

/* ---------- Space ---------- */
function drawSpaceship(c, { color, time, moving }) {
  const flame = (moving ? 0.17 : 0.07) + Math.sin(time * 30) * 0.03;
  polygon(c, "#ff8a2b", [-0.22, -0.08], [-0.24 - flame, 0], [-0.22, 0.08]);
  polygon(c, "#ffe36b", [-0.22, -0.04], [-0.23 - flame * 0.55, 0], [-0.22, 0.04]);
  for (const s of [-1, 1]) { // wings
    polygon(c, INK, [0.1, s * 0.06], [-0.2, s * 0.33], [-0.31, s * 0.31], [-0.22, s * 0.05]);
    polygon(c, color, [0.05, s * 0.07], [-0.2, s * 0.295], [-0.27, s * 0.28], [-0.2, s * 0.07]);
  }
  oval(c, 0.05, 0, 0.33, 0.14, INK); oval(c, 0.05, 0, 0.31, 0.12, "#eef2fa");
  polygon(c, color, [0.36, 0], [0.24, -0.095], [0.24, 0.095]);
  circle(c, 0.1, 0, 0.075, INK); circle(c, 0.1, 0, 0.058, "#6fe0ff"); circle(c, 0.12, -0.02, 0.018, "#fff");
  box(c, -0.21, -0.04, 0.15, 0.08, 0.03, color);
}
function drawThreeEyedAlien(c, { time }) {
  const bob = Math.sin(time * 8) * 0.03, orange = "#ff7a4d";
  for (const x of [-0.14, 0, 0.14]) inkedLine(c, orange, 0.07, [x * 0.8, 0.15], [x, 0.32 + (x ? bob * Math.sign(x) : 0)]);
  for (const s of [-1, 1]) { inkedLine(c, orange, 0.028, [s * 0.08, -0.2], [s * 0.15, -0.34 + s * bob]); circle(c, s * 0.15, -0.35 + s * bob, 0.045, "#ffe36b"); }
  oval(c, 0, 0, 0.25, 0.26, INK); oval(c, 0, 0, 0.23, 0.24, orange);
  for (const [x, y] of [[-0.11, -0.04], [0.11, -0.04], [0, -0.13]]) { circle(c, x, y, 0.06, "#fff"); circle(c, x + 0.012, y + 0.008, 0.029, INK); }
  box(c, -0.1, 0.07, 0.2, 0.075, 0.035, "#5a1230");
  for (const x of [-0.075, -0.015, 0.045]) polygon(c, "#fff", [x, 0.07], [x + 0.035, 0.07], [x + 0.017, 0.11]);
}
function drawUfo(c, { time }) {
  halfOval(c, 0, 0.01, 0.2, 0.29, INK); halfOval(c, 0, 0.01, 0.18, 0.265, "#bdeeff");
  circle(c, 0, -0.08, 0.095, "#ff6fb5"); // pilot
  for (const x of [-0.035, 0.045]) { circle(c, x, -0.1, 0.029, "#fff"); circle(c, x + 0.005, -0.095, 0.015, INK); }
  oval(c, 0, 0.07, 0.39, 0.145, INK); oval(c, 0, 0.065, 0.37, 0.12, "#a9b5cc"); oval(c, 0, 0.03, 0.28, 0.055, "#d6deec");
  for (let i = -2; i <= 2; i++) circle(c, i * 0.13, 0.1 - Math.abs(i) * 0.018, 0.032, (Math.floor(time * 6) + i + 2) % 2 ? "#ffe36b" : "#ff5470");
}
function drawSlimeAlien(c, { time }) {
  const squash = Math.sin(time * 7) * 0.03, w = 0.29 + squash, top = -0.27 + squash;
  for (const [grow, color] of [[0.02, INK], [0, "#c25bf0"]]) {
    c.fillStyle = color; c.beginPath(); c.moveTo(-w - grow, 0.24 + grow);
    c.bezierCurveTo(-w - grow, top - grow, w + grow, top - grow, w + grow, 0.24 + grow);
    for (let i = 3; i >= -3; i--) c.lineTo((w * i) / 3.5, 0.24 + grow + (i % 2 ? 0.09 : 0));
    c.closePath(); c.fill();
  }
  circle(c, 0.02, -0.01, 0.11, "#fff"); circle(c, 0.045, 0, 0.055, "#35d6b5"); circle(c, 0.05, 0, 0.028, INK);
  line(c, INK, 0.03, [-0.09, 0.16], [0, 0.185], [0.12, 0.155]);
  circle(c, -0.14, -0.02, 0.028, "#e3a9ff");
}
function paintForceField(c, walls) {
  strokeWalls(c, walls, 0.3, "rgba(80,120,255,.22)");
  strokeWalls(c, walls, 0.17, "#2b3a8f");
  strokeWalls(c, walls, 0.1, "#5f8bff");
  strokeWalls(c, walls, 0.035, "#d8f3ff");
  for (const [x1, y1, x2, y2] of walls) for (const [x, y] of [[x1, y1], [x2, y2]]) { circle(c, x, y, 0.105, "#1c2766"); circle(c, x, y, 0.07, "#8fd8ff"); circle(c, x, y, 0.03, "#fff"); }
}

/* ---------- School ---------- */
function drawPupil(c, { color, time, moving }) {
  person(c, { time, moving, shirt: color, trousers: "#3d5fa8", hair: "#8a4b22" });
  box(c, -0.34, -0.13, 0.25, 0.31, 0.06, INK); box(c, -0.32, -0.11, 0.21, 0.27, 0.045, "#e8413a"); // school bag
  box(c, -0.32, -0.11, 0.21, 0.13, 0.045, "#c42f35");
  for (const x of [-0.29, -0.18]) box(c, x, 0, 0.035, 0.06, 0.01, "#ffe45c");
  box(c, -0.3, 0.09, 0.17, 0.03, 0.01, "#ffe45c");
  arm(c, color, 0.13, 0.08);
}
function drawTeacher(c, { time, moving }) {
  person(c, { time, moving, shirt: "#5b7a4c", trousers: "#4a3f55", hair: "#8d8f96" });
  polygon(c, "#fff", [0.02, -0.035], [0.12, -0.035], [0.08, 0.1]); polygon(c, "#d23b3b", [0.055, -0.035], [0.1, -0.035], [0.08, 0.1]); // shirt and tie
  line(c, INK, 0.018, [0.02, -0.19], [0.05, -0.19]); circle(c, 0.09, -0.185, 0.05, INK); circle(c, 0.09, -0.185, 0.036, "#e4f6ff"); circle(c, 0.1, -0.18, 0.018, INK);
  const swing = Math.sin(time * 6) * 0.05;
  line(c, INK, 0.05, [0.17, 0.03], [0.37, -0.22 + swing]); line(c, "#d99a4e", 0.025, [0.17, 0.03], [0.37, -0.22 + swing]); // pointer
  arm(c, "#5b7a4c", 0.17, 0.03);
}
function drawTeacherWithBook(c, { time, moving }) {
  circle(c, -0.1, -0.33, 0.085, INK); circle(c, -0.1, -0.33, 0.065, "#6b3a1e"); // bun
  person(c, { time, moving, shirt: "#a33c74", trousers: "#2f3a5c", hair: "#6b3a1e" });
  circle(c, 0.09, -0.185, 0.05, INK); circle(c, 0.09, -0.185, 0.036, "#e4f6ff"); circle(c, 0.1, -0.18, 0.018, INK);
  box(c, 0.11, -0.05, 0.2, 0.24, 0.02, INK); box(c, 0.13, -0.03, 0.16, 0.2, 0.01, "#2f7fc4"); box(c, 0.16, 0.02, 0.1, 0.04, 0.01, "#fff");
  arm(c, "#a33c74", 0.13, 0.08);
}
function paintBookshelves(c, walls) {
  strokeWalls(c, walls, 0.3, "rgba(40,45,60,.3)", 0.06);
  strokeWalls(c, walls, 0.25, "#6b3f1f");
  strokeWalls(c, walls, 0.19, "#95592c");
  alongWalls(walls, 9, (x, y, horizontal) => {
    const color = pickOne(["#e2504a", "#3f86d6", "#f2bf3d", "#49a86a", "#9a5bc4", "#f0ede2"]), tall = random(0.13, 0.17);
    if (horizontal) box(c, x - 0.04, y - tall / 2, 0.08, tall, 0.012, color); else box(c, x - tall / 2, y - 0.04, tall, 0.08, 0.012, color);
  });
}

/* ---------- Winter ---------- */
function drawSkier(c, { color, time, moving }) {
  c.rotate(moving ? 0.1 + Math.sin(time * 8) * 0.04 : 0);
  line(c, INK, 0.07, [-0.34, 0.355], [0.28, 0.355], [0.38, 0.29]); line(c, "#e23d4b", 0.035, [-0.34, 0.355], [0.28, 0.355], [0.38, 0.29]); // skis
  person(c, { time, moving, shirt: color, trousers: "#2d4a7c", walks: false });
  const push = moving ? Math.sin(time * 8) * 0.08 : 0;
  line(c, INK, 0.03, [0.15, 0.02], [0.02 - push, 0.34]); // pole
  arm(c, color, 0.15, 0.02, "#e23d4b");
  halfOval(c, 0.02, -0.22, 0.16, 0.16, INK); halfOval(c, 0.02, -0.235, 0.14, 0.13, color); // woolly hat
  box(c, -0.14, -0.26, 0.32, 0.06, 0.03, INK); box(c, -0.12, -0.25, 0.28, 0.04, 0.02, "#fff"); circle(c, 0, -0.375, 0.05, INK); circle(c, 0, -0.375, 0.036, "#fff");
  line(c, "#e23d4b", 0.05, [-0.08, -0.07], [0.1, -0.07]); line(c, "#e23d4b", 0.045, [-0.08, -0.06], [-0.24, -0.02 + push]); // scarf
}
function paintSnowyFirs(c, walls) {
  strokeWalls(c, walls, 0.3, "rgba(70,110,150,.35)", 0.06);
  strokeWalls(c, walls, 0.2, "#7fa6c2");
  const spots = [];
  alongWalls(walls, 4, (x, y) => spots.push([x, y]), 0.03);
  for (const [x, y] of spots.sort((a, b) => a[1] - b[1])) { // back to front
    const s = random(0.85, 1.15), green = pickOne(["#1d6b52", "#237a5a", "#185c4a"]);
    for (const [top, bottom, half] of [[-0.24, -0.06, 0.09], [-0.16, 0.08, 0.13]]) {
      polygon(c, green, [x, y + top * s], [x + half * s, y + bottom * s], [x - half * s, y + bottom * s]);
      polygon(c, "#fff", [x, y + top * s], [x + half * 0.5 * s, y + (top + (bottom - top) * 0.5) * s], [x, y + (top + (bottom - top) * 0.36) * s], [x - half * 0.5 * s, y + (top + (bottom - top) * 0.5) * s]);
    }
  }
}

/* ---------- Supermarket ---------- */
function drawShopper(c, { color, time, moving }) {
  person(c, { time, moving, shirt: color, trousers: "#40527a", hair: "#3a2a22" });
  circle(c, 0.17, 0.05, 0.05, "#ff8a2b"); circle(c, 0.25, 0.05, 0.05, "#63c74d"); // fruit
  c.strokeStyle = INK; c.lineWidth = 0.028; c.beginPath(); c.arc(0.21, 0.08, 0.11, Math.PI, 0); c.stroke();
  polygon(c, INK, [0.07, 0.06], [0.36, 0.06], [0.32, 0.24], [0.11, 0.24]); polygon(c, "#e23d4b", [0.1, 0.085], [0.33, 0.085], [0.3, 0.215], [0.13, 0.215]);
  arm(c, color, 0.17, -0.01);
}
function drawCart(c, { time, frame, full }) {
  const rattle = Math.sin(time * 25) * 0.008;
  for (const x of [-0.16, 0.17]) { circle(c, x, 0.3, 0.065, INK); circle(c, x, 0.3, 0.028, "#cfd6de"); }
  c.translate(0, rattle);
  if (full) { circle(c, -0.1, -0.17, 0.09, "#63c74d"); box(c, 0, -0.32, 0.12, 0.2, 0.02, "#f2bf3d"); box(c, 0.13, -0.26, 0.09, 0.14, 0.02, "#4b8fe0"); }
  inkedLine(c, frame, 0.04, [-0.38, -0.24], [-0.28, -0.22], [-0.17, 0.2], [0.2, 0.2]);
  polygon(c, INK, [-0.29, -0.18], [0.36, -0.15], [0.27, 0.13], [-0.2, 0.13]); polygon(c, "#dfe6ee", [-0.25, -0.15], [0.32, -0.125], [0.245, 0.1], [-0.18, 0.1]);
  for (const x of [-0.14, -0.05]) line(c, "#8794a5", 0.015, [x, -0.14], [x + 0.01, 0.1]);
  line(c, "#8794a5", 0.015, [-0.22, -0.03], [0.28, -0.02]);
  line(c, frame, 0.045, [-0.27, -0.165], [0.33, -0.14]);
  for (const x of [0.08, 0.21]) { circle(c, x, -0.05, 0.055, "#fff"); circle(c, x + 0.015, -0.045, 0.028, INK); } // angry face
  line(c, INK, 0.028, [0.02, -0.13], [0.12, -0.095]); line(c, INK, 0.028, [0.27, -0.125], [0.18, -0.095]);
  line(c, INK, 0.025, [0.08, 0.065], [0.14, 0.04], [0.21, 0.065]);
}
function paintShelves(c, walls) {
  strokeWalls(c, walls, 0.3, "rgba(60,60,80,.28)", 0.06);
  strokeWalls(c, walls, 0.25, "#56657a");
  strokeWalls(c, walls, 0.19, "#c3cddb");
  alongWalls(walls, 6, (x, y) => {
    const color = pickOne(["#e8413a", "#ff9a2e", "#63c74d", "#4b8fe0", "#f7d23e", "#d65bb0"]);
    if (Math.random() < 0.5) { circle(c, x, y, 0.07, color); circle(c, x - 0.02, y - 0.025, 0.02, "rgba(255,255,255,.7)"); }
    else { box(c, x - 0.055, y - 0.075, 0.11, 0.15, 0.02, color); box(c, x - 0.055, y - 0.02, 0.11, 0.05, 0, "rgba(255,255,255,.75)"); }
  });
}

/* ---------- City ---------- */
function drawBandit(c, { color, time, moving }) {
  circle(c, -0.24, 0, 0.155, INK); circle(c, -0.24, 0, 0.135, "#c99a5b"); polygon(c, "#c99a5b", [-0.2, -0.1], [-0.1, -0.15], [-0.12, -0.05]); // loot
  line(c, "#7a5426", 0.026, [-0.2, -0.05], [-0.27, -0.055], [-0.27, 0], [-0.21, 0.005], [-0.21, 0.06], [-0.28, 0.06]);
  person(c, { time, moving, shirt: color, trousers: "#39404d" });
  for (const y of [-0.045, 0.025, 0.095]) box(c, -0.12, y, 0.24, 0.032, 0, INK); // stripes
  arm(c, color, 0.13, 0.09);
  halfOval(c, 0.02, -0.22, 0.155, 0.15, INK); halfOval(c, 0.02, -0.235, 0.13, 0.11, color); // hat
  box(c, -0.1, -0.23, 0.26, 0.085, 0.03, "#0e1116"); circle(c, 0.09, -0.19, 0.03, "#fff"); circle(c, 0.1, -0.188, 0.016, INK); // mask
}
function drawPoliceCar(c, { time, stripe }) {
  for (const x of [-0.22, 0.2]) for (const y of [-0.2, 0.2]) box(c, x - 0.07, y - 0.035, 0.14, 0.07, 0.02, "#0c0f14");
  box(c, -0.38, -0.2, 0.76, 0.4, 0.11, INK); box(c, -0.36, -0.18, 0.72, 0.36, 0.09, "#f1f4f8");
  for (const y of [-0.18, 0.11]) box(c, -0.33, y, 0.64, 0.07, 0.02, stripe);
  polygon(c, "#28384c", [0.08, -0.13], [0.18, -0.105], [0.18, 0.105], [0.08, 0.13]); polygon(c, "#28384c", [-0.2, -0.12], [-0.26, -0.1], [-0.26, 0.1], [-0.2, 0.12]);
  for (const y of [-0.13, 0.13]) circle(c, 0.345, y, 0.034, "#fff3a8");
  const on = Math.floor(time * 6) % 2; // flashing lights
  circle(c, -0.06, on ? -0.07 : 0.07, 0.17, "rgba(70,140,255,.35)");
  box(c, -0.1, -0.14, 0.09, 0.28, 0.03, INK);
  box(c, -0.085, -0.125, 0.06, 0.115, 0.02, on ? "#9fd0ff" : "#1d4fc0"); box(c, -0.085, 0.01, 0.06, 0.115, 0.02, on ? "#1d4fc0" : "#9fd0ff");
}
function paintHouses(c, walls) {
  strokeWalls(c, walls, 0.34, "#8e959f");
  strokeWalls(c, walls, 0.26, "#6a717c");
  alongWalls(walls, 3, (x, y) => { // roofs from above
    const s = 0.24, [light, dark] = pickOne([["#d9694b", "#b04f36"], ["#c98a4a", "#a36c34"], ["#8794c9", "#6573ab"], ["#b9585f", "#944047"]]);
    box(c, x - s / 2 - 0.015, y - s / 2 - 0.015, s + 0.03, s + 0.03, 0.03, "#2b3038");
    box(c, x - s / 2, y - s / 2, s, s / 2, 0.02, light); box(c, x - s / 2, y, s, s / 2, 0.02, dark);
    box(c, x + 0.03, y - 0.085, 0.045, 0.05, 0.008, "#ffe9a0");
  });
}

/* ---------- Haunted castle ---------- */
function drawKnight(c, { color, time, moving }) {
  person(c, { time, moving, shirt: "#b9c4d2", trousers: "#7d899a" });
  line(c, INK, 0.075, [-0.06, -0.33], [-0.2, -0.38], [-0.25, -0.27]); line(c, color, 0.045, [-0.06, -0.33], [-0.2, -0.38], [-0.25, -0.27]); // plume
  circle(c, 0.02, -0.21, 0.165, INK); circle(c, 0.02, -0.21, 0.143, "#d3dce6");
  box(c, 0.02, -0.245, 0.15, 0.05, 0.02, INK); for (const y of [-0.16, -0.12]) line(c, INK, 0.014, [0.07, y], [0.14, y]);
  polygon(c, INK, [-0.06, -0.09], [0.25, -0.09], [0.24, 0.1], [0.095, 0.24], [-0.05, 0.1]); // shield
  polygon(c, color, [-0.03, -0.06], [0.22, -0.06], [0.21, 0.085], [0.095, 0.2], [-0.02, 0.085]);
  line(c, "#fff", 0.035, [0.095, -0.04], [0.095, 0.15]); line(c, "#fff", 0.035, [0.0, 0.03], [0.19, 0.03]);
}
function drawGhost(c, { time }) {
  const wave = i => Math.sin(time * 6 + i * 1.6) * 0.03;
  for (const [grow, color] of [[0.022, INK], [0, "#f4f6ff"]]) {
    c.fillStyle = color; c.beginPath(); c.moveTo(-0.25 - grow, 0.25 + grow);
    c.bezierCurveTo(-0.3 - grow, -0.46 - grow, 0.3 + grow, -0.46 - grow, 0.25 + grow, 0.25 + grow);
    for (let i = 5; i >= 0; i--) c.lineTo(-0.25 + i * 0.1, (i % 2 ? 0.35 : 0.23) + grow + wave(i));
    c.closePath(); c.fill();
  }
  for (const s of [-1, 1]) { inkedLine(c, "#f4f6ff", 0.07, [s * 0.22, 0.0], [s * 0.33, -0.09 + wave(s)]); oval(c, 0.03 + s * 0.075, -0.1, 0.036, 0.052, INK); }
  oval(c, 0.03, 0.04, 0.05, 0.065, INK);
}
function drawBat(c, { time }) {
  const flap = Math.sin(time * 16) * 0.13;
  for (const s of [-1, 1]) for (const [grow, color] of [[0.025, INK], [0, "#7a4fb0"]]) {
    polygon(c, color, [s * 0.05, -0.06 - grow], [s * (0.25 + grow), -0.2 + flap - grow * 1.5], [s * (0.39 + grow), 0.0 + flap], [s * 0.28, 0.02 + flap * 0.6 + grow], [s * 0.2, 0.13 + flap * 0.4 + grow], [s * 0.12, 0.06 + grow], [s * 0.05, 0.12 + grow]);
  }
  for (const s of [-1, 1]) { polygon(c, INK, [s * 0.02, -0.12], [s * 0.13, -0.3], [s * 0.15, -0.08]); polygon(c, "#9a6fd6", [s * 0.05, -0.13], [s * 0.12, -0.25], [s * 0.13, -0.09]); }
  circle(c, 0, 0, 0.16, INK); circle(c, 0, 0, 0.138, "#5a3a8c");
  for (const x of [-0.055, 0.055]) { circle(c, x, -0.03, 0.038, "#ffe45c"); circle(c, x, -0.025, 0.018, INK); }
  for (const x of [-0.045, 0.02]) polygon(c, "#fff", [x, 0.05], [x + 0.03, 0.05], [x + 0.015, 0.1]);
}
function paintCastleWalls(c, walls) {
  strokeWalls(c, walls, 0.32, "rgba(10,8,25,.4)", 0.06);
  strokeWalls(c, walls, 0.26, "#262236");
  alongWalls(walls, 4, (x, y, horizontal) => {
    const color = pickOne(["#8d8aa3", "#7b7892", "#9d9ab2", "#706d86"]);
    for (const side of [-0.055, 0.055]) { const shift = side > 0 ? 0.06 : -0.06; if (horizontal) box(c, x - 0.105 + shift, y + side - 0.045, 0.21, 0.09, 0.02, color); else box(c, x + side - 0.045, y - 0.105 + shift, 0.09, 0.21, 0.02, color); }
  });
  alongWalls(walls, 1, (x, y) => { // torches
    if (Math.random() > 0.12) return;
    circle(c, x, y, 0.3, "rgba(255,170,50,.16)"); circle(c, x, y, 0.17, "rgba(255,190,70,.3)");
    oval(c, x, y - 0.03, 0.065, 0.1, "#ff8a2b"); oval(c, x, y - 0.01, 0.036, 0.06, "#ffe36b");
  });
}

/* ---------- Dinosaur valley ---------- */
function drawCaveKid(c, { color, time, moving }) {
  const swing = moving ? Math.sin(time * 12) * 0.05 : 0;
  person(c, { time, moving, shirt: color, trousers: "#f4c9a0", hair: "#5a2f18" });
  for (const [x, y] of [[-0.07, -0.02], [0.04, 0.03], [-0.03, 0.09], [0.07, 0.11]]) circle(c, x, y, 0.024, "#5a3a22"); // fur spots
  for (const x of [-0.13, -0.05, 0.04, 0.12]) polygon(c, INK, [x - 0.05, -0.28], [x - 0.02, -0.41], [x + 0.05, -0.29]); // wild hair
  for (const x of [-0.12, -0.04, 0.04, 0.1]) polygon(c, "#5a2f18", [x - 0.05, -0.27], [x - 0.015, -0.38], [x + 0.045, -0.28]);
  line(c, INK, 0.09, [0.16, 0.06], [0.25, -0.1 + swing]); line(c, INK, 0.155, [0.27, -0.14 + swing], [0.31, -0.23 + swing]); // club
  line(c, "#a87342", 0.05, [0.16, 0.06], [0.25, -0.1 + swing]); line(c, "#a87342", 0.115, [0.27, -0.14 + swing], [0.31, -0.23 + swing]);
  arm(c, "#f4c9a0", 0.16, 0.05);
}
function drawTRex(c, { time }) {
  const stride = Math.sin(time * 10) * 0.07, skin = "#35a08c", bite = Math.abs(Math.sin(time * 6)) * 0.05;
  polygon(c, INK, [-0.05, -0.11], [-0.42, 0.06 + stride], [-0.04, 0.2]); polygon(c, skin, [-0.05, -0.075], [-0.37, 0.055 + stride], [-0.04, 0.165]); // tail
  for (const s of [stride, -stride]) { inkedLine(c, skin, 0.09, [-0.02, 0.12], [s, 0.3]); oval(c, s + 0.03, 0.335, 0.08, 0.04, INK); }
  oval(c, 0, 0.05, 0.185, 0.2, INK); oval(c, 0, 0.05, 0.163, 0.178, skin); oval(c, 0.05, 0.09, 0.095, 0.13, "#d5efc2");
  box(c, 0.0, -0.36, 0.4, 0.2, 0.07, INK); box(c, 0.02, -0.19 + bite, 0.33, 0.095, 0.035, INK); // jaws
  box(c, 0.02, -0.34, 0.36, 0.16, 0.055, skin); box(c, 0.04, -0.175 + bite, 0.29, 0.06, 0.02, skin); box(c, 0.0, -0.25, 0.13, 0.17, 0.04, skin);
  for (const x of [0.15, 0.21, 0.27, 0.33]) polygon(c, "#fff", [x - 0.022, -0.182], [x + 0.022, -0.182], [x, -0.13]);
  circle(c, 0.15, -0.28, 0.042, "#fff"); circle(c, 0.163, -0.275, 0.022, INK); line(c, INK, 0.024, [0.09, -0.34], [0.2, -0.31]);
  inkedLine(c, skin, 0.04, [0.13, 0.0], [0.22, 0.03], [0.24, -0.01]);
}
function drawPterosaur(c, { time }) {
  const flap = Math.sin(time * 9) * 0.15;
  for (const [grow, color] of [[0.022, INK], [0, "#c9603c"]]) { // far wing
    polygon(c, color, [-0.02, -0.02 - grow], [0.12, -0.33 + flap - grow * 1.6], [0.3 + grow, -0.26 + flap], [0.14, 0.04 + grow]);
  }
  for (const [grow, color] of [[0.022, INK], [0, "#f0835a"]]) { // near wing
    polygon(c, color, [0.1, -0.02 - grow], [-0.05, -0.32 + flap - grow * 1.6], [-0.3 - grow, -0.25 + flap], [-0.17, 0.08 + grow]);
  }
  oval(c, 0, 0.05, 0.215, 0.095, INK); oval(c, 0, 0.05, 0.195, 0.075, "#d4603a");
  polygon(c, INK, [0.13, -0.1], [-0.06, -0.23], [0.17, -0.02]); polygon(c, "#ffd23f", [0.12, -0.1], [-0.01, -0.19], [0.15, -0.06]); // crest
  polygon(c, INK, [0.16, -0.13], [0.43, 0.02], [0.16, 0.07]); polygon(c, "#ffc26b", [0.19, -0.09], [0.38, 0.015], [0.19, 0.04]);
  circle(c, 0.17, -0.03, 0.1, INK); circle(c, 0.17, -0.03, 0.08, "#f0835a");
  circle(c, 0.19, -0.05, 0.035, "#fff"); circle(c, 0.2, -0.045, 0.018, INK); line(c, INK, 0.02, [0.14, -0.1], [0.23, -0.08]);
  for (const x of [-0.1, -0.03]) line(c, INK, 0.028, [x, 0.12], [x - 0.05, 0.21]);
}
function paintRocksAndFerns(c, walls) {
  strokeWalls(c, walls, 0.3, "rgba(60,25,15,.4)", 0.07);
  strokeWalls(c, walls, 0.2, "#5d5348");
  alongWalls(walls, 5, (x, y) => {
    const r = random(0.085, 0.125), color = pickOne(["#9b8f80", "#87796a", "#aea190"]);
    oval(c, x, y, r * 1.1, r, "#4a4038"); oval(c, x, y - 0.01, r * 0.95, r * 0.85, color); oval(c, x - r * 0.3, y - r * 0.4, r * 0.35, r * 0.2, "rgba(255,255,255,.3)");
  }, 0.03);
  alongWalls(walls, 1, (x, y) => {
    if (Math.random() > 0.4) return;
    for (let i = -2; i <= 2; i++) { line(c, "#1e5e34", 0.055, [x, y + 0.06], [x + i * 0.07, y - 0.13 + Math.abs(i) * 0.045]); line(c, "#4db35a", 0.028, [x, y + 0.06], [x + i * 0.07, y - 0.13 + Math.abs(i) * 0.045]); }
  }, 0.2);
}

/* ---------- Pirate island ---------- */
function drawCabinBoy(c, { color, time, moving }) {
  person(c, { time, moving, shirt: "#fff", trousers: "#2f4a80" });
  for (const y of [-0.055, 0.02, 0.095]) box(c, -0.12, y, 0.24, 0.04, 0, color);
  arm(c, "#fff", 0.13, 0.09);
  halfOval(c, 0.02, -0.215, 0.16, 0.155, INK); halfOval(c, 0.02, -0.23, 0.138, 0.12, color); // headscarf
  for (const y of [-0.27, -0.17]) { line(c, INK, 0.07, [-0.13, -0.225], [-0.25, y]); line(c, color, 0.04, [-0.13, -0.225], [-0.25, y]); }
  for (const [x, y] of [[-0.04, -0.29], [0.06, -0.31], [0.1, -0.255]]) circle(c, x, y, 0.016, "#fff");
}
function drawPirate(c, { time, moving }) {
  person(c, { time, moving, shirt: "#a02c3a", trousers: "#2c2f3a" });
  box(c, -0.12, 0.07, 0.24, 0.05, 0, INK); box(c, 0.02, 0.07, 0.06, 0.05, 0.01, "#ffd23f");
  oval(c, 0.05, -0.115, 0.115, 0.075, INK); oval(c, 0.05, -0.105, 0.095, 0.065, "#3a2418"); // beard
  circle(c, 0.09, -0.19, 0.038, INK); line(c, INK, 0.018, [-0.1, -0.24], [0.14, -0.18]); // eye patch
  polygon(c, INK, [-0.24, -0.25], [-0.13, -0.42], [0.03, -0.37], [0.18, -0.42], [0.28, -0.25], [0.02, -0.29]); // hat
  circle(c, 0.03, -0.34, 0.03, "#fff"); line(c, "#fff", 0.014, [-0.02, -0.31], [0.08, -0.31]);
  const swing = Math.sin(time * 8) * 0.05;
  c.lineCap = "round"; // sabre
  for (const [width, color] of [[0.07, INK], [0.036, "#e4ebf2"]]) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(0.19, 0.04); c.quadraticCurveTo(0.36, -0.03, 0.36, -0.22 + swing); c.stroke(); }
  arm(c, "#a02c3a", 0.18, 0.04); line(c, "#ffd23f", 0.03, [0.17, -0.02], [0.22, 0.07]);
}
function drawCrab(c, { time }) {
  const step = Math.sin(time * 14) * 0.035, red = "#ee4a35", snap = Math.abs(Math.sin(time * 5)) * 0.35;
  for (const s of [-1, 1]) {
    for (const i of [0, 1, 2]) inkedLine(c, red, 0.035, [s * 0.15, 0.1 + i * 0.04], [s * (0.31 - i * 0.03), 0.13 + i * 0.07 + (i % 2 ? step : -step)], [s * (0.34 - i * 0.05), 0.24 + i * 0.05]);
    inkedLine(c, red, 0.05, [s * 0.18, 0.02], [s * 0.3, -0.08]);
    for (const [r, color] of [[0.115, INK], [0.09, red]]) { c.fillStyle = color; c.beginPath(); c.moveTo(s * 0.3, -0.15); c.arc(s * 0.3, -0.18, r, -Math.PI / 2 + 0.25 + snap, -Math.PI / 2 - 0.25 - snap + Math.PI * 2); c.closePath(); c.fill(); }
    inkedLine(c, red, 0.025, [s * 0.07, 0], [s * 0.07, -0.13]); circle(c, s * 0.07, -0.16, 0.055, INK); circle(c, s * 0.07, -0.16, 0.04, "#fff"); circle(c, s * 0.07 + 0.01, -0.155, 0.02, INK);
  }
  oval(c, 0, 0.09, 0.245, 0.165, INK); oval(c, 0, 0.09, 0.222, 0.143, red); oval(c, -0.06, 0.03, 0.08, 0.035, "#ff8a6e");
  line(c, INK, 0.022, [-0.06, 0.15], [0, 0.13], [0.06, 0.15]);
}
function paintSea(c, walls) {
  strokeWalls(c, walls, 0.36, "rgba(150,105,45,.35)");
  strokeWalls(c, walls, 0.3, "#fff");
  strokeWalls(c, walls, 0.24, "#5cc8e8");
  strokeWalls(c, walls, 0.16, "#2391c8");
  alongWalls(walls, 3, (x, y) => line(c, "rgba(255,255,255,.65)", 0.02, [x - 0.05, y], [x, y - 0.025], [x + 0.05, y]), 0.03);
  alongWalls(walls, 1, (x, y) => { // tiny islands with a palm tree
    if (Math.random() > 0.17) return;
    oval(c, x, y + 0.1, 0.16, 0.075, "#f0d48a");
    line(c, "#6b4220", 0.06, [x, y + 0.1], [x + 0.03, y - 0.14]); line(c, "#a8703a", 0.035, [x, y + 0.1], [x + 0.03, y - 0.14]);
    for (const a of [-2.9, -2.3, -1.2, -0.5, 0.15]) { line(c, "#1c6b35", 0.065, [x + 0.03, y - 0.14], [x + 0.03 + Math.cos(a) * 0.17, y - 0.13 + Math.sin(a) * 0.1]); line(c, "#43b552", 0.035, [x + 0.03, y - 0.14], [x + 0.03 + Math.cos(a) * 0.17, y - 0.13 + Math.sin(a) * 0.1]); }
  });
}

/* ---------- Pyramid ---------- */
function drawArchaeologist(c, { color, time, moving }) {
  line(c, INK, 0.1, [-0.1, -0.2], [-0.2, -0.13], [-0.19, -0.02]); line(c, "#a8481e", 0.065, [-0.1, -0.2], [-0.2, -0.13], [-0.19, -0.02]); // ponytail
  person(c, { time, moving, shirt: color, trousers: "#6b5a3c", hair: "#a8481e" });
  line(c, "#5a3a1e", 0.035, [-0.1, -0.07], [0.1, 0.13]);
  oval(c, 0.02, -0.265, 0.235, 0.052, INK); box(c, -0.12, -0.41, 0.27, 0.16, 0.06, INK); // hat
  box(c, -0.1, -0.39, 0.23, 0.13, 0.045, "#8a5a30"); oval(c, 0.02, -0.268, 0.21, 0.032, "#8a5a30"); box(c, -0.1, -0.31, 0.23, 0.035, 0, "#3d2614");
  const flicker = Math.sin(time * 20) * 0.02; // torch
  inkedLine(c, "#7a4a22", 0.04, [0.18, 0.1], [0.24, -0.08]);
  circle(c, 0.26, -0.17, 0.17, "rgba(255,190,70,.25)"); oval(c, 0.26, -0.17, 0.065, 0.11 + flicker, "#ff8a2b"); oval(c, 0.26, -0.14, 0.035, 0.065, "#ffe36b");
  arm(c, color, 0.19, 0.06);
}
function drawMummy(c, { time, moving }) {
  const wrap = "#efe6cc", sway = Math.sin(time * 6) * 0.03;
  person(c, { time, moving, shirt: wrap, trousers: wrap, skin: wrap });
  for (const y of [0.0, 0.07, 0.13]) line(c, "#b8a67a", 0.018, [-0.12, y], [0.12, y - 0.04]);
  for (const y of [-0.28, -0.24, -0.13]) line(c, "#b8a67a", 0.018, [-0.09, y], [0.13, y - 0.02]);
  box(c, -0.02, -0.225, 0.17, 0.07, 0.02, INK); for (const x of [0.03, 0.105]) circle(c, x, -0.19, 0.022, "#ff5d3a"); // glowing eyes
  for (const y of [-0.04, 0.05]) { inkedLine(c, wrap, 0.065, [0.02, y], [0.33, y - 0.03 + (y < 0 ? sway : -sway)]); line(c, "#b8a67a", 0.016, [0.15, y - 0.04], [0.17, y + 0.02]); }
  line(c, wrap, 0.03, [0.33, 0.03 - sway], [0.35, 0.15], [0.31, 0.22]); // loose bandage
}
function drawScorpion(c, { time }) {
  const step = Math.sin(time * 14) * 0.03, sting = Math.sin(time * 5) * 0.03, shell = "#8a2f5c";
  for (const x of [-0.12, -0.03, 0.06, 0.13]) line(c, INK, 0.035, [x, 0.17], [x - 0.04, 0.24], [x - 0.06 + (x > 0 ? step : -step), 0.33]);
  const tail = [[-0.2, 0.12], [-0.31, 0.02], [-0.31, -0.13], [-0.21, -0.24], [-0.07, -0.25 + sting]];
  for (const [x, y] of tail) circle(c, x, y, 0.085, INK); for (const [x, y] of tail) circle(c, x, y, 0.062, shell);
  polygon(c, INK, [-0.07, -0.33 + sting], [0.09, -0.19 + sting], [-0.05, -0.19 + sting]); polygon(c, "#ffd23f", [-0.05, -0.295 + sting], [0.05, -0.21 + sting], [-0.04, -0.215 + sting]);
  oval(c, 0, 0.13, 0.225, 0.115, INK); oval(c, 0, 0.13, 0.202, 0.092, shell); for (const x of [-0.09, -0.01]) line(c, "#5f1c3d", 0.02, [x, 0.05], [x, 0.21]);
  inkedLine(c, shell, 0.045, [0.16, 0.13], [0.27, 0.05]); circle(c, 0.31, 0.0, 0.088, INK); circle(c, 0.31, 0.0, 0.065, shell); polygon(c, INK, [0.31, 0], [0.42, -0.06], [0.42, 0.03]);
  circle(c, 0.13, 0.08, 0.038, "#fff"); circle(c, 0.14, 0.085, 0.02, INK); line(c, INK, 0.02, [0.08, 0.03], [0.17, 0.05]);
}
function paintSandstone(c, walls) {
  strokeWalls(c, walls, 0.32, "rgba(30,15,5,.45)", 0.06);
  strokeWalls(c, walls, 0.27, "#8a6428");
  alongWalls(walls, 3, (x, y) => { // blocks with symbols
    const s = 0.27; box(c, x - s / 2, y - s / 2, s, s, 0.02, "#8a6428"); box(c, x - s / 2 + 0.015, y - s / 2 + 0.015, s - 0.03, s - 0.03, 0.02, pickOne(["#efcf8a", "#e6c176", "#f3d99c"]));
    const color = pickOne(["#2d6fb5", "#b5482d", "#2f8a6a"]), sign = Math.random();
    if (sign < 0.2) { oval(c, x, y, 0.075, 0.042, color); circle(c, x, y, 0.027, "#fff3cf"); line(c, color, 0.018, [x + 0.02, y + 0.03], [x + 0.05, y + 0.085]); }
    else if (sign < 0.4) for (const d of [-0.035, 0.03]) line(c, color, 0.02, [x - 0.075, y + d], [x - 0.035, y + d - 0.03], [x, y + d], [x + 0.035, y + d - 0.03], [x + 0.075, y + d]);
    else if (sign < 0.55) { circle(c, x, y - 0.04, 0.036, color); circle(c, x, y - 0.04, 0.017, "#fff3cf"); line(c, color, 0.022, [x, y], [x, y + 0.085]); line(c, color, 0.022, [x - 0.045, y + 0.025], [x + 0.045, y + 0.025]); }
  });
}

/* ---------- Farm ---------- */
function drawFox(c, { color, time, moving }) {
  const fur = "#f47b2a", dark = "#4a2a20", cream = "#fff6e8";
  const stride = moving ? Math.sin(time * 11) * 0.06 : 0.02, wag = Math.sin(time * 6) * 0.1;
  const shape = (color, grow, draw) => { c.fillStyle = c.strokeStyle = color; c.lineWidth = grow * 2; c.lineJoin = "round"; c.beginPath(); draw(); c.closePath(); c.fill(); if (grow) c.stroke(); };
  const outlined = (color, draw) => { shape(INK, 0.022, draw); shape(color, 0, draw); };

  c.save(); c.translate(-0.2, 0.08); c.rotate(wag); // bushy tail with a white tip
  outlined(fur, () => { c.moveTo(0.02, 0.05); c.bezierCurveTo(-0.2, 0.12, -0.27, -0.1, -0.15, -0.33); c.bezierCurveTo(-0.03, -0.24, 0.02, -0.12, 0.04, -0.03); });
  shape(cream, 0, () => { c.moveTo(-0.196, -0.2); c.quadraticCurveTo(-0.185, -0.27, -0.15, -0.33); c.quadraticCurveTo(-0.085, -0.28, -0.05, -0.215); c.lineTo(-0.09, -0.18); c.lineTo(-0.12, -0.215); c.lineTo(-0.155, -0.17); });
  c.restore();

  for (const [x, s] of [[-0.17, stride], [-0.09, -stride], [0.07, stride], [0.14, -stride]]) { // legs with dark socks
    inkedLine(c, fur, 0.06, [x, 0.12], [x + s, 0.31]);
    line(c, dark, 0.06, [x + s * 0.7, 0.25], [x + s, 0.31]);
  }
  outlined(fur, () => c.ellipse(-0.02, 0.08, 0.235, 0.115, 0, 0, 7));
  oval(c, -0.02, 0.15, 0.15, 0.035, cream);

  for (const x of [0.06, 0.23]) { // ears with dark tips
    outlined(fur, () => { c.moveTo(x - 0.065, -0.17); c.lineTo(x - 0.01, -0.36); c.lineTo(x + 0.065, -0.19); });
    polygon(c, dark, [x - 0.028, -0.295], [x - 0.01, -0.355], [x + 0.018, -0.3]);
    polygon(c, "#ffc9a3", [x - 0.03, -0.19], [x - 0.004, -0.275], [x + 0.032, -0.2]);
  }
  outlined(fur, () => { // head with a pointed snout
    c.moveTo(-0.01, -0.09); c.bezierCurveTo(-0.01, -0.27, 0.24, -0.29, 0.29, -0.13);
    c.quadraticCurveTo(0.35, -0.09, 0.41, -0.055); c.quadraticCurveTo(0.34, 0.01, 0.23, 0.025); c.bezierCurveTo(0.1, 0.05, 0.0, 0.01, -0.01, -0.09);
  });
  shape(cream, 0, () => { c.moveTo(0.02, -0.035); c.quadraticCurveTo(0.12, -0.09, 0.2, -0.065); c.quadraticCurveTo(0.31, -0.06, 0.39, -0.05); c.quadraticCurveTo(0.33, 0.005, 0.23, 0.022); c.bezierCurveTo(0.12, 0.045, 0.05, 0.02, 0.02, -0.035); });
  circle(c, 0.4, -0.065, 0.034, INK);
  line(c, INK, 0.015, [0.25, -0.005], [0.31, -0.018], [0.345, -0.03]);
  for (const x of [0.115, 0.235]) { oval(c, x, -0.125, 0.026, 0.036, INK); circle(c, x + 0.008, -0.14, 0.011, "#fff"); }

  polygon(c, INK, [-0.12, 0.0], [0.27, 0.02], [0.1, 0.275]); // neckerchief in the player's color
  polygon(c, color, [-0.075, 0.03], [0.225, 0.045], [0.097, 0.235]);
}
function drawTractor(c, { time }) {
  const puff = (time * 1.5) % 1;
  circle(c, 0.17 - puff * 0.12, -0.33 - puff * 0.08, 0.035 + puff * 0.05, `rgba(90,90,90,${0.55 * (1 - puff)})`);
  inkedLine(c, "#5a6270", 0.035, [0.17, -0.06], [0.17, -0.26]);
  box(c, -0.24, -0.35, 0.27, 0.32, 0.04, INK); box(c, -0.215, -0.325, 0.22, 0.26, 0.025, "#bdeeff"); // cab
  box(c, -0.27, -0.375, 0.33, 0.065, 0.02, INK); box(c, -0.25, -0.36, 0.29, 0.035, 0.01, "#d92f2f");
  box(c, -0.28, -0.09, 0.66, 0.27, 0.05, INK); box(c, -0.26, -0.07, 0.62, 0.23, 0.035, "#e23d3d");
  for (const x of [0.17, 0.29]) { circle(c, x, -0.02, 0.045, "#fff"); circle(c, x + 0.012, -0.015, 0.023, INK); } // angry face
  line(c, INK, 0.024, [0.11, -0.085], [0.2, -0.055]); line(c, INK, 0.024, [0.34, -0.085], [0.26, -0.055]); line(c, INK, 0.022, [0.17, 0.09], [0.23, 0.07], [0.29, 0.09]);
  for (const [x, y, r] of [[-0.16, 0.16, 0.2], [0.25, 0.24, 0.125]]) {
    circle(c, x, y, r, INK); circle(c, x, y, r * 0.55, "#ffd23f"); circle(c, x, y, r * 0.18, INK);
    for (let i = 0; i < 8; i++) { const a = time * 6 + i * 0.785; circle(c, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.09, "#5a6270"); }
  }
}
function paintHayBales(c, walls) {
  strokeWalls(c, walls, 0.32, "rgba(20,50,15,.4)", 0.06);
  strokeWalls(c, walls, 0.27, "#8a5f16");
  strokeWalls(c, walls, 0.225, "#e3b23c");
  alongWalls(walls, 14, (x, y) => { const a = random(0, 3.1), d = random(0.04, 0.08); line(c, pickOne(["#f8dc7c", "#c08d24", "#fbe9a5", "#d49f2e"]), 0.017, [x - Math.cos(a) * d, y - Math.sin(a) * d], [x + Math.cos(a) * d, y + Math.sin(a) * d]); }, 0.055);
  alongWalls(walls, 2, (x, y, horizontal) => (horizontal ? line(c, "#a8322d", 0.024, [x, y - 0.1], [x, y + 0.1]) : line(c, "#a8322d", 0.024, [x - 0.1, y], [x + 0.1, y])));
}

/* ---------- Kitchen ---------- */
function drawMouse(c, { color, time, moving }) {
  const stride = moving ? Math.sin(time * 14) * 0.07 : 0.04, fur = "#a7afbd";
  for (const [width, tone] of [[0.06, INK], [0.03, "#f3a3b5"]]) { c.strokeStyle = tone; c.lineWidth = width; c.lineCap = "round"; c.beginPath(); c.moveTo(-0.12, 0.17); c.bezierCurveTo(-0.3, 0.28, -0.26, 0.0, -0.38, 0.04 + stride); c.stroke(); } // tail
  for (const s of [stride, -stride]) { inkedLine(c, fur, 0.06, [0, 0.2], [s, 0.31]); oval(c, s + 0.03, 0.335, 0.07, 0.035, "#f3a3b5"); }
  oval(c, 0, 0.11, 0.185, 0.175, INK); oval(c, 0, 0.11, 0.162, 0.152, color);
  for (const x of [-0.14, 0.13]) { circle(c, x, -0.27, 0.125, INK); circle(c, x, -0.27, 0.102, fur); circle(c, x, -0.27, 0.066, "#f8c1cd"); }
  oval(c, 0.03, -0.12, 0.195, 0.15, INK); oval(c, 0.03, -0.12, 0.172, 0.128, fur); oval(c, 0.17, -0.09, 0.09, 0.065, fur);
  circle(c, 0.255, -0.1, 0.036, "#ef6f8e"); circle(c, 0.09, -0.15, 0.034, INK); circle(c, 0.1, -0.162, 0.012, "#fff");
  for (const d of [-0.05, 0.02]) line(c, INK, 0.012, [0.17, -0.065], [0.31, -0.03 + d]);
  arm(c, color, 0.15, 0.09, fur);
}
function drawVacuum(c, { time }) {
  const rattle = Math.sin(time * 28) * 0.007;
  c.strokeStyle = INK; c.lineCap = "round";
  for (const [width, color] of [[0.085, INK], [0.05, "#8b95a5"]]) { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(-0.02, -0.1); c.bezierCurveTo(0.03, -0.42, 0.32, -0.38, 0.32, 0.22); c.stroke(); } // hose
  polygon(c, INK, [0.24, 0.17], [0.38, 0.17], [0.43, 0.35], [0.17, 0.35]); polygon(c, "#5a6270", [0.26, 0.2], [0.36, 0.2], [0.395, 0.32], [0.21, 0.32]);
  c.translate(0, rattle);
  box(c, -0.38, -0.13, 0.52, 0.41, 0.16, INK); box(c, -0.355, -0.105, 0.47, 0.36, 0.14, "#7a4fe0"); box(c, -0.355, 0.13, 0.47, 0.06, 0, "#ffd23f");
  for (const x of [-0.16, 0.0]) { circle(c, x, 0.0, 0.06, "#fff"); circle(c, x + 0.018, 0.005, 0.03, INK); }
  line(c, INK, 0.03, [-0.24, -0.09], [-0.12, -0.05]); line(c, INK, 0.03, [0.07, -0.09], [-0.03, -0.05]);
  for (const x of [-0.27, 0.03]) { circle(c, x, 0.29, 0.075, INK); circle(c, x, 0.29, 0.032, "#cfd6de"); }
}
function paintTablecloth(c, walls) {
  strokeWalls(c, walls, 0.32, "rgba(20,70,60,.3)", 0.06);
  strokeWalls(c, walls, 0.27, "#8f1f2b");
  strokeWalls(c, walls, 0.23, "#e8434d");
  alongWalls(walls, 6, (x, y, horizontal) => { for (const d of [-0.055, 0.055]) box(c, x + (horizontal ? 0 : d) - 0.036, y + (horizontal ? d : 0) - 0.036, 0.072, 0.072, 0.008, "#fff4f0"); });
  alongWalls(walls, 1, (x, y) => {
    const kind = Math.random();
    if (kind < 0.13) { circle(c, x, y, 0.15, "#5a6270"); circle(c, x, y, 0.135, "#fff"); circle(c, x, y, 0.085, "#dbe8f0"); circle(c, x, y, 0.05, pickOne(["#ff9a2e", "#63c74d", "#e8413a"])); } // plate
    else if (kind < 0.24) { circle(c, x, y, 0.17, "#2f6fc0"); circle(c, x, y, 0.155, "#8cc0ff"); line(c, "#fff", 0.05, [x, y], [x + 0.13, y - 0.05]); circle(c, x, y, 0.1, "#fff"); circle(c, x, y, 0.072, "#9a5a30"); } // cup
  });
}

/* ---------- Treasures ---------- */
function drawChest(c) {
  box(c, -0.27, -0.21, 0.54, 0.44, 0.05, "#4a2508");
  box(c, -0.24, -0.18, 0.48, 0.17, [0.09, 0.09, 0, 0], "#b5651d");
  box(c, -0.24, 0.02, 0.48, 0.18, 0.02, "#96501a");
  for (const x of [-0.18, 0.11]) box(c, x, -0.18, 0.07, 0.38, 0, "#ffd23f");
  box(c, -0.24, -0.02, 0.48, 0.05, 0, "#ffd23f");
  box(c, -0.055, -0.04, 0.11, 0.13, 0.02, "#fff0a8");
  circle(c, 0, 0.02, 0.022, "#4a2508");
}
function drawBananas(c) {
  for (const turn of [0.5, 0, -0.5]) {
    c.save(); c.translate(-0.02, -0.18); c.rotate(turn);
    for (const [width, color] of [[0.16, INK], [0.115, "#ffd93b"]]) {
      c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, 0.02); c.quadraticCurveTo(0.09, 0.2, 0.01, 0.34); c.stroke();
    }
    c.restore();
  }
  inkedLine(c, "#7a5426", 0.05, [-0.02, -0.23], [-0.02, -0.16]);
}
function drawStar(c) {
  const star = r => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * 0.5 : r; return [Math.cos(a) * d, Math.sin(a) * d]; });
  polygon(c, INK, ...star(0.32)); polygon(c, "#ffd23f", ...star(0.265)); polygon(c, "#fff0a8", ...star(0.13));
}
function drawFootball(c) {
  circle(c, 0, 0, 0.255, INK); circle(c, 0, 0, 0.23, "#fff");
  const corner = (i, r) => [Math.cos(i * 1.2566 - 1.571) * r, Math.sin(i * 1.2566 - 1.571) * r];
  polygon(c, INK, ...[0, 1, 2, 3, 4].map(i => corner(i, 0.095)));
  for (let i = 0; i < 5; i++) { line(c, INK, 0.022, corner(i, 0.09), corner(i, 0.17)); polygon(c, INK, corner(i, 0.15), corner(i + 0.28, 0.225), corner(i - 0.28, 0.225)); }
}
function drawPresent(c) {
  box(c, -0.245, -0.13, 0.49, 0.38, 0.04, INK); box(c, -0.22, -0.02, 0.44, 0.245, 0.02, "#d9363e"); box(c, -0.225, -0.11, 0.45, 0.12, 0.02, "#f0545b");
  box(c, -0.04, -0.11, 0.08, 0.335, 0, "#ffe07a");
  for (const s of [-1, 1]) { oval(c, s * 0.085, -0.18, 0.09, 0.06, INK); oval(c, s * 0.085, -0.18, 0.065, 0.036, "#ffe07a"); }
  circle(c, 0, -0.165, 0.045, "#f5c84a");
}
function drawDonut(c) {
  circle(c, 0, 0, 0.27, INK); circle(c, 0, 0, 0.245, "#d99a55"); circle(c, 0, -0.01, 0.215, "#ff7eb6");
  circle(c, 0, 0, 0.095, INK); circle(c, 0, 0, 0.07, "#fff2df");
  ["#fff", "#ffe45c", "#6fe0ff", "#8df07a", "#fff", "#ffe45c", "#6fe0ff", "#8df07a"].forEach((color, i) => {
    const a = i * 0.785 + 0.3, x = Math.cos(a) * 0.155, y = Math.sin(a) * 0.155;
    line(c, color, 0.03, [x - 0.018, y - 0.012 * (i % 3)], [x + 0.018, y + 0.012 * (i % 3)]);
  });
}
function drawDiamond(c) {
  polygon(c, INK, [-0.2, -0.22], [0.2, -0.22], [0.325, -0.06], [0, 0.3], [-0.325, -0.06]);
  polygon(c, "#5fd4ff", [-0.185, -0.19], [0.185, -0.19], [0.28, -0.06], [0, 0.25], [-0.28, -0.06]);
  polygon(c, "#c9f3ff", [-0.185, -0.19], [0, -0.19], [-0.1, -0.06], [-0.28, -0.06]); polygon(c, "#9be6ff", [0, -0.19], [0.1, -0.06], [-0.1, -0.06]);
  polygon(c, "#2fa9e0", [0.1, -0.06], [0.28, -0.06], [0, 0.25]);
}
function drawCrown(c) {
  polygon(c, INK, [-0.27, 0.23], [-0.32, -0.17], [-0.14, -0.03], [0, -0.27], [0.14, -0.03], [0.32, -0.17], [0.27, 0.23]);
  polygon(c, "#ffd23f", [-0.235, 0.2], [-0.275, -0.1], [-0.13, 0.02], [0, -0.2], [0.13, 0.02], [0.275, -0.1], [0.235, 0.2]);
  box(c, -0.235, 0.12, 0.47, 0.08, 0, "#e5a91f");
  for (const [x, y, color] of [[-0.29, -0.18, "#ff5470"], [0, -0.27, "#5fd4ff"], [0.29, -0.18, "#ff5470"]]) { circle(c, x, y, 0.05, INK); circle(c, x, y, 0.034, color); }
  for (const [x, color] of [[-0.13, "#5fd4ff"], [0, "#ff5470"], [0.13, "#5fd4ff"]]) circle(c, x, 0.16, 0.026, color);
}
function drawDinoEgg(c) {
  oval(c, 0, 0.0, 0.215, 0.285, INK); oval(c, 0, 0.0, 0.19, 0.26, "#fbf3d9");
  for (const [x, y, r] of [[-0.08, -0.1, 0.05], [0.07, -0.14, 0.032], [0.09, 0.02, 0.055], [-0.06, 0.08, 0.04], [0.04, 0.16, 0.045], [-0.13, 0.0, 0.025]]) circle(c, x, y, r, "#4fb5a0");
}
function drawGoldenMask(c) {
  polygon(c, INK, [-0.13, -0.28], [0.13, -0.28], [0.27, -0.05], [0.27, 0.25], [-0.27, 0.25], [-0.27, -0.05]);
  polygon(c, "#2d5fc4", [-0.12, -0.25], [0.12, -0.25], [0.24, -0.04], [0.24, 0.22], [-0.24, 0.22], [-0.24, -0.04]);
  for (const y of [-0.02, 0.07, 0.16]) for (const x of [-0.24, 0.13]) box(c, x, y, 0.11, 0.04, 0, "#ffd23f");
  box(c, -0.13, -0.25, 0.26, 0.05, 0, "#ffd23f");
  oval(c, 0, -0.01, 0.135, 0.18, "#ffd23f"); box(c, -0.035, 0.15, 0.07, 0.11, 0.02, "#e5a91f");
  for (const x of [-0.055, 0.055]) { oval(c, x, -0.04, 0.036, 0.023, "#fff"); circle(c, x, -0.04, 0.018, INK); line(c, INK, 0.014, [x - 0.04, -0.085], [x + 0.04, -0.085]); }
  line(c, "#a8700f", 0.02, [-0.035, 0.08], [0.035, 0.08]);
}
function drawChicken(c) {
  for (const x of [-0.05, 0.06]) line(c, "#f08a1d", 0.03, [x, 0.17], [x, 0.29], [x + 0.055, 0.29]);
  for (const [x, y] of [[0.1, -0.27], [0.165, -0.285], [0.22, -0.25]]) circle(c, x, y, 0.055, INK); // comb
  for (const [grow, color] of [[0.025, INK], [0, "#fff"]]) {
    polygon(c, color, [-0.1, 0.1 + grow], [-0.31 - grow, -0.17 - grow * 1.5], [-0.17, -0.12 - grow], [0, -0.02 - grow]); // tail
    oval(c, -0.03, 0.06, 0.21 + grow, 0.15 + grow, color);
    oval(c, 0.13, -0.09, 0.105 + grow, 0.145 + grow, color);
  }
  for (const [x, y] of [[0.1, -0.265], [0.165, -0.28], [0.215, -0.245]]) circle(c, x, y, 0.033, "#e8413a");
  oval(c, 0.14, -0.13, 0.095, 0.1, "#fff");
  polygon(c, INK, [0.215, -0.17], [0.34, -0.1], [0.215, -0.06]); polygon(c, "#ffb02e", [0.225, -0.14], [0.3, -0.1], [0.225, -0.085]);
  oval(c, 0.215, -0.035, 0.026, 0.042, "#e8413a");
  circle(c, 0.165, -0.14, 0.025, INK);
  oval(c, -0.06, 0.06, 0.115, 0.075, INK); oval(c, -0.055, 0.052, 0.1, 0.06, "#e9edf3"); // wing
}
function drawCheese(c) {
  polygon(c, INK, [-0.32, 0.03], [0.17, -0.25], [0.31, -0.03], [0.31, 0.24], [-0.32, 0.24]);
  polygon(c, "#ffe27a", [-0.27, 0.03], [0.165, -0.215], [0.275, -0.03]); polygon(c, "#ffc933", [-0.29, 0.045], [0.28, -0.005], [0.28, 0.21], [-0.29, 0.21]);
  for (const [x, y, r] of [[-0.15, 0.12, 0.05], [0.04, 0.09, 0.036], [0.17, 0.13, 0.055], [-0.02, 0.18, 0.025]]) circle(c, x, y, r, "#d99a16");
  oval(c, 0.12, -0.09, 0.05, 0.026, "#e8b43a");
}

/* ---------- The list ---------- */
// name      shown when the level starts
// ground    colors of the ground, top and bottom
// details   paints things lying on the ground
// walls     paints the walls, a list of [x1, y1, x2, y2]
// motion    optional: things that move in the background
// hero      the player's figure; it has to show the player's color
// enemies   at least one; caught(who) says what happened, with who = "dich", "Gelb" or "Grün"
// treasure  what to collect; goal is shown when the level starts
// ambience  a quiet sound, played every one or two seconds; must not come from the enemies
// enemySound  optional, played instead of ambience when there are enemies
const speckle = (color, small, large) => (c, maze) => scatter(maze, 2, (x, y) => circle(c, x, y, random(small, large), color));
const SCENES = [
  {
    name: "Korallenriff", ground: ["#1b86ab", "#0d5583"], details: speckle("rgba(220,245,255,.22)", 0.012, 0.032), walls: paintCoral,
    motion: (c, maze, time) => drift(maze, time, 14, -0.5, (x, y, i) => circle(c, x, y, 0.04 + (i % 3) * 0.02, "rgba(225,250,255,.22)")),
    treasure: { draw: drawChest, goal: "Sammle die Schatztruhen!" },
    hero: { draw: drawDiver, turns: true },
    enemies: [
      { draw: drawShark, turns: true, caught: who => `Ein Hai hat ${who} gefressen!` },
      { draw: drawJellyfish, floats: true, caught: who => `Eine Qualle hat ${who} gestochen!` },
    ],
    ambience() { // rising air bubbles
      for (let i = 0; i < random(2, 6); i++) {
        const from = random(180, 500);
        playTone({ from, to: from * random(1.8, 2.8), delay: i * 0.09 + random(0, 0.05), duration: random(0.07, 0.16), volume: random(0.03, 0.07) });
      }
    },
  },
  {
    name: "Dschungel", ground: ["#d3ac70", "#b08650"], details: speckle("rgba(90,55,20,.25)", 0.012, 0.035), walls: paintBushes,
    motion: (c, maze, time) => drift(maze, time, 9, 0.35, (x, y, i) => {
      c.save(); c.translate(x, y); c.rotate(time + i); oval(c, 0, 0, 0.09, 0.04, i % 2 ? "rgba(60,140,60,.55)" : "rgba(190,150,40,.55)"); c.restore();
    }),
    treasure: { draw: drawBananas, goal: "Sammle die Bananen!" },
    hero: { draw: drawExplorer },
    enemies: [
      { draw: (c, look) => drawBeast(c, { ...look, fur: "#454b57", chest: "#7a818e", face: "#9aa1ad" }), caught: who => `Ein Gorilla hat ${who} geschnappt!` },
      { draw: (c, look) => drawFourLegged(c, { ...look, fur: "#ff9a2e", ears: "round", stripes: INK, fangs: true }), caught: who => `Ein Tiger hat ${who} erwischt!` },
    ],
    ambience() { // a bird
      const from = random(1500, 2600);
      for (let i = 0; i < random(2, 5); i++) playTone({ from, to: from * random(1.15, 1.5), delay: i * 0.13, duration: 0.09, volume: 0.03 });
    },
  },
  {
    name: "Weltraum", ground: ["#17123f", "#2a1a57"],
    details(c, maze) {
      scatter(maze, 0.05, (x, y) => circle(c, x, y, random(0.5, 1.1), pickOne(["rgba(190,80,220,.1)", "rgba(60,140,255,.1)"]))); // nebula
      scatter(maze, 4, (x, y) => circle(c, x, y, random(0.008, 0.028), pickOne(["#fff", "#cfe3ff", "#ffeec2"])));
    },
    walls: paintForceField,
    motion: (c, maze, time) => drift(maze, time, 12, 0.12, (x, y, i) => circle(c, x, y, 0.025 + Math.abs(Math.sin(time * 2 + i)) * 0.025, "rgba(255,255,255,.8)")),
    treasure: { draw: drawStar, goal: "Sammle die Sterne!" },
    hero: { draw: drawSpaceship, turns: true },
    enemies: [
      { draw: drawThreeEyedAlien, floats: true, caught: who => `Ein dreiäugiges Alien hat ${who} geschnappt!` },
      { draw: drawUfo, floats: true, caught: who => `Ein Ufo hat ${who} entführt!` },
      { draw: drawSlimeAlien, floats: true, caught: who => `Ein Schleim-Alien hat ${who} verschluckt!` },
    ],
    ambience() { // a distant computer
      for (let i = 0; i < 3; i++) playTone({ from: pickOne([440, 587, 659, 880, 988]), delay: i * 0.12, duration: 0.1, volume: 0.022 });
    },
  },
  {
    name: "Schule", ground: ["#c9d6df", "#aebfcc"],
    details(c, maze) { // floor tiles
      for (let y = 0; y < maze.height; y++) for (let x = 0; x < maze.width; x++) if ((x + y) % 2) box(c, x, y, 1, 1, 0, "rgba(255,255,255,.22)");
      scatter(maze, 0.12, (x, y) => { c.save(); c.translate(x, y); c.rotate(random(-0.6, 0.6)); box(c, -0.1, -0.13, 0.2, 0.26, 0.01, "rgba(255,255,255,.8)"); for (let i = -2; i < 3; i++) line(c, "rgba(90,120,170,.5)", 0.012, [-0.07, i * 0.04], [0.07, i * 0.04]); c.restore(); }); // lost homework
    },
    walls: paintBookshelves,
    treasure: { draw: drawFootball, goal: "Sammle die Fußbälle!" },
    hero: { draw: drawPupil },
    enemies: [
      { draw: drawTeacher, caught: who => `Ein Lehrer hat ${who} in die Klasse zurückgeschickt!` },
      { draw: drawTeacherWithBook, caught: who => `Eine Lehrerin hat ${who} in die Klasse zurückgeschickt!` },
    ],
    ambience() { // chalk on a blackboard
      for (let i = 0; i < random(2, 5); i++) playNoise({ filter: "bandpass", from: random(2200, 3200), delay: i * 0.16, duration: 0.09, volume: 0.05 });
    },
  },
  {
    name: "Winterland", ground: ["#e3f0fa", "#bfd9ec"],
    details(c, maze) {
      scatter(maze, 0.4, (x, y) => oval(c, x, y, random(0.15, 0.35), random(0.04, 0.09), "rgba(255,255,255,.7)"));
      scatter(maze, 0.15, (x, y) => { for (const d of [0, 0.09]) line(c, "rgba(120,160,195,.35)", 0.025, [x, y + d], [x + 0.6, y + d + 0.08]); }); // ski tracks
    },
    walls: paintSnowyFirs,
    motion: (c, maze, time) => drift(maze, time, 45, 0.6, (x, y, i) => { circle(c, x, y, 0.045 + (i % 3) * 0.012, "rgba(120,165,205,.35)"); circle(c, x, y, 0.03 + (i % 3) * 0.012, "#fff"); }),
    treasure: { draw: drawPresent, goal: "Sammle die Geschenke!" },
    hero: { draw: drawSkier },
    enemies: [
      { draw: (c, look) => drawBeast(c, { ...look, fur: "#ffffff", chest: "#dcecf7", face: "#8fc3e6", armsUp: true, fangs: true }), caught: who => `Ein Yeti hat ${who} gepackt!` },
      { draw: (c, look) => drawBeast(c, { ...look, fur: "#9fb4e8", chest: "#c9d6f7", face: "#e8eefc", armsUp: true, fangs: true }), caught: who => `Ein Eis-Yeti hat ${who} gepackt!` },
    ],
    ambience() { playNoise({ filter: "bandpass", from: random(350, 500), to: random(700, 1000), duration: 0.95, volume: 0.09 }); }, // wind
  },
  {
    name: "Supermarkt", ground: ["#f3ead8", "#e2d5bd"],
    details(c, maze) {
      for (let y = 0; y < maze.height * 2; y++) for (let x = 0; x < maze.width * 2; x++) if ((x + y) % 2) box(c, x / 2, y / 2, 0.5, 0.5, 0, "rgba(150,175,190,.22)");
    },
    walls: paintShelves,
    treasure: { draw: drawDonut, goal: "Sammle die Donuts!" },
    hero: { draw: drawShopper },
    enemies: [
      { draw: (c, look) => drawCart(c, { ...look, frame: "#e23d4b" }), caught: who => `Ein wilder Einkaufswagen hat ${who} gerammt!` },
      { draw: (c, look) => drawCart(c, { ...look, frame: "#3f86d6", full: true }), caught: who => `Ein voller Einkaufswagen hat ${who} gerammt!` },
    ],
    ambience() { for (let i = 0; i < random(1, 3); i++) playTone({ type: "square", from: 1250, delay: i * 0.3, duration: 0.08, volume: 0.012 }); }, // checkout
  },
  {
    name: "Stadt", ground: ["#555c67", "#434954"],
    details(c, maze) {
      scatter(maze, 3, (x, y) => circle(c, x, y, random(0.01, 0.025), "rgba(255,255,255,.09)"));
      for (let y = 0; y < maze.height; y++) for (let x = 0; x < maze.width; x++) { // road markings lead to the next cell
        if (maze.open[y][x][RIGHT]) box(c, x + 0.86, y + 0.48, 0.28, 0.04, 0, "rgba(255,255,255,.5)");
        if (maze.open[y][x][DOWN]) box(c, x + 0.48, y + 0.86, 0.04, 0.28, 0, "rgba(255,255,255,.5)");
      }
    },
    walls: paintHouses,
    treasure: { draw: drawDiamond, goal: "Sammle die Diamanten!" },
    hero: { draw: drawBandit },
    enemies: [
      { draw: (c, look) => drawPoliceCar(c, { ...look, stripe: "#2563d9" }), turns: true, caught: who => `Ein Polizeiauto hat ${who} gestoppt!` },
      { draw: (c, look) => drawPoliceCar(c, { ...look, stripe: "#1f9a55" }), turns: true, caught: who => `Eine Streife hat ${who} geschnappt!` },
    ],
    ambience() { playNoise({ filter: "lowpass", from: random(250, 350), to: random(500, 700), duration: 0.95, volume: 0.07 }); }, // distant traffic
    enemySound() { for (let i = 0; i < 4; i++) playTone({ from: i % 2 ? 440 : 587, delay: i * 0.24, duration: 0.24, volume: 0.016 }); }, // distant siren
  },
  {
    name: "Geisterschloss", ground: ["#77758c", "#56536a"],
    details(c, maze) { // flagstones
      for (let y = 0; y < maze.height; y++) for (let x = 0; x < maze.width * 2; x++) box(c, x / 2 + (y % 2) * 0.25 + 0.02, y + 0.02, 0.46, 0.96, 0.03, `rgba(${Math.random() < 0.5 ? "255,255,255" : "0,0,20"},.06)`);
    },
    walls: paintCastleWalls,
    motion: (c, maze, time) => drift(maze, time, 7, -0.15, (x, y, i) => oval(c, x + Math.sin(time * 0.3 + i) * 0.8, y, 1.1, 0.28, "rgba(225,225,255,.08)")),
    treasure: { draw: drawCrown, goal: "Sammle die Kronen!" },
    hero: { draw: drawKnight },
    enemies: [
      { draw: drawGhost, floats: true, caught: who => `Ein Gespenst hat ${who} erschreckt!` },
      { draw: drawBat, floats: true, caught: who => `Eine Fledermaus hat ${who} gebissen!` },
    ],
    ambience() { for (let i = 0; i < random(3, 7); i++) playNoise({ filter: "bandpass", from: random(1500, 3000), delay: random(0, 0.7), duration: 0.03, volume: 0.06 }); }, // crackling torches
    enemySound() { const from = random(420, 560); playTone({ from, to: from * 1.25, duration: 0.5, volume: 0.03 }); playTone({ from: from * 1.25, to: from * 0.7, delay: 0.4, duration: 0.8, volume: 0.03 }); }, // howling
  },
  {
    name: "Dino-Tal", ground: ["#d99a72", "#b06f4c"],
    details(c, maze) {
      speckle("rgba(90,35,15,.25)", 0.015, 0.04)(c, maze);
      scatter(maze, 0.12, (x, y) => { oval(c, x, y, 0.07, 0.09, "rgba(90,35,15,.22)"); for (const d of [-0.08, 0, 0.08]) oval(c, x + d, y - 0.12, 0.027, 0.06, "rgba(90,35,15,.22)"); }); // footprints
    },
    walls: paintRocksAndFerns,
    motion: (c, maze, time) => drift(maze, time, 10, -0.3, (x, y, i) => circle(c, x, y, 0.02 + (i % 3) * 0.01, "rgba(255,120,40,.6)")), // embers
    treasure: { draw: drawDinoEgg, goal: "Sammle die Dino-Eier!" },
    hero: { draw: drawCaveKid },
    enemies: [
      { draw: drawTRex, caught: who => `Ein T-Rex hat ${who} gefressen!` },
      { draw: drawPterosaur, floats: true, caught: who => `Ein Flugsaurier hat ${who} davongetragen!` },
    ],
    ambience() { playNoise({ filter: "bandpass", from: random(600, 900), to: random(1200, 1600), duration: 0.9, volume: 0.05 }); }, // wind in the ferns
    enemySound() { playTone({ type: "sawtooth", from: random(170, 230), to: 95, duration: 0.7, volume: 0.02 }); playNoise({ filter: "bandpass", from: 500, to: 220, duration: 0.6, volume: 0.05 }); }, // distant growl
  },
  {
    name: "Pirateninsel", ground: ["#f8e6b0", "#ebcd86"],
    details(c, maze) {
      speckle("rgba(150,105,45,.22)", 0.012, 0.03)(c, maze);
      scatter(maze, 0.1, (x, y) => { halfOval(c, x, y, 0.08, 0.09, "rgba(255,150,130,.75)"); for (const d of [-0.04, 0, 0.04]) line(c, "rgba(255,255,255,.7)", 0.012, [x, y], [x + d, y - 0.07]); }); // shells
    },
    walls: paintSea,
    treasure: { draw: drawChest, goal: "Sammle die Schatztruhen!" },
    hero: { draw: drawCabinBoy },
    enemies: [
      { draw: drawPirate, caught: who => `Ein Pirat hat ${who} gefangen genommen!` },
      { draw: drawCrab, caught: who => `Eine Krabbe hat ${who} gezwickt!` },
    ],
    ambience() { // waves and a gull
      playNoise({ filter: "lowpass", from: 500, to: 1400, duration: 0.95, volume: 0.035 });
      if (Math.random() < 0.4) for (const delay of [0.2, 0.45]) playTone({ from: 1500, to: 950, delay, duration: 0.18, volume: 0.022 });
    },
  },
  {
    name: "Pyramide", ground: ["#8f6c42", "#6a4c2b"],
    details(c, maze) {
      for (let y = 0; y < maze.height; y++) for (let x = 0; x < maze.width; x++) box(c, x + 0.03, y + 0.03, 0.94, 0.94, 0.04, `rgba(255,220,150,${random(0.03, 0.12)})`);
      speckle("rgba(255,225,160,.2)", 0.012, 0.03)(c, maze);
    },
    walls: paintSandstone,
    treasure: { draw: drawGoldenMask, goal: "Sammle die goldenen Masken!" },
    hero: { draw: drawArchaeologist },
    enemies: [
      { draw: drawMummy, caught: who => `Eine Mumie hat ${who} eingewickelt!` },
      { draw: drawScorpion, caught: who => `Ein Skorpion hat ${who} gestochen!` },
    ],
    ambience() { const notes = [440, 466, 554, 587, 659], first = Math.floor(random(0, 3)); for (let i = 0; i < 3; i++) playTone({ type: "triangle", from: notes[first + (i === 1 ? 2 : i ? 1 : 0)], delay: i * 0.22, duration: 0.3, volume: 0.02 }); }, // flute
  },
  {
    name: "Bauernhof", ground: ["#6aa84f", "#4c8439"],
    details(c, maze) {
      scatter(maze, 2, (x, y) => { for (const d of [-0.03, 0.03]) line(c, "rgba(30,80,25,.4)", 0.016, [x, y], [x + d, y - 0.08]); });
      scatter(maze, 0.35, (x, y) => { for (let i = 0; i < 5; i++) circle(c, x + Math.cos(i * 1.257) * 0.035, y + Math.sin(i * 1.257) * 0.035, 0.022, "rgba(255,255,255,.85)"); circle(c, x, y, 0.02, "#ffd23f"); }); // daisies
    },
    walls: paintHayBales,
    treasure: { draw: drawChicken, goal: "Sammle die Hühner!" },
    hero: { draw: drawFox },
    enemies: [
      { draw: (c, look) => drawFourLegged(c, { ...look, fur: "#c79a6b", ears: "floppy", fangs: true }), caught: who => `Ein Hofhund hat ${who} geschnappt!` },
      { draw: drawTractor, caught: who => `Ein Traktor hat ${who} verjagt!` },
    ],
    ambience() { for (let i = 0; i < random(2, 5); i++) playTone({ type: "triangle", from: random(520, 640), to: i ? 420 : 760, delay: i * 0.17, duration: 0.08, volume: 0.035 }); }, // chickens
  },
  {
    name: "Küche", ground: ["#d3efe4", "#aedccb"],
    details(c, maze) {
      for (let y = 0; y < maze.height; y++) for (let x = 0; x < maze.width; x++) if ((x + y) % 2) box(c, x, y, 1, 1, 0, "rgba(40,130,110,.17)");
      scatter(maze, 0.8, (x, y) => circle(c, x, y, random(0.015, 0.035), "rgba(150,95,40,.45)")); // crumbs
    },
    walls: paintTablecloth,
    treasure: { draw: drawCheese, goal: "Sammle den Käse!" },
    hero: { draw: drawMouse },
    enemies: [
      { draw: (c, look) => drawFourLegged(c, { ...look, fur: "#59607a", belly: "#e8ebf2", ears: "pointed", stripes: "#3a4058", fangs: true }), caught: who => `Eine Katze hat ${who} gefangen!` },
      { draw: drawVacuum, caught: who => `Ein Staubsauger hat ${who} eingesaugt!` },
    ],
    ambience() { for (const delay of [0, 0.35]) playTone({ from: random(700, 900), to: 1500, delay, duration: 0.06, volume: 0.035 }); }, // dripping tap
  },
];
