const viewer = document.querySelector('.viewer');
const handset = viewer.querySelector('.handset');
const views = document.querySelectorAll('[data-yaw]');

// Join a rounded perimeter with tangent planes, in the same units as the SVG faces.
function rim(cx, cy, width, height, radius, depth, z, lens = false) {
  const points = [];
  for (let corner = 0; corner < 4; corner++) {
    const x = cx + (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius);
    const y = cy + (corner < 2 ? 1 : -1) * (height / 2 - radius);
    for (let step = 0; step <= 10; step++) {
      const angle = (corner + step / 10) * Math.PI / 2;
      points.push([x + radius * Math.cos(angle), y + radius * Math.sin(angle)]);
    }
  }
  points.forEach(([x, y], i) => {
    const [endX, endY] = points[(i + 1) % points.length];
    const length = Math.hypot(endX - x, endY - y);
    if (length < .01) return;
    const angle = Math.atan2(endY - y, endX - x);
    const strip = document.createElement('i');
    strip.className = lens ? 'barrel' : 'rail';
    strip.style.width = `${length + .6}px`;
    strip.style.height = `${depth}px`;
    strip.style.left = `${(x + endX - length) / 2 - .3}px`;
    strip.style.top = `${(y + endY - depth) / 2}px`;
    strip.style.transform = `translateZ(${z}px) rotateZ(${angle}rad) rotateX(90deg)`;
    strip.style.setProperty('--shade', .22 + .2 * Math.sin(angle * 2 + 1));
    if (!lens && length > 400) strip.classList.add(x < cx ? 'volume' : 'power');
    handset.append(strip);
  });
}
rim(120, 245, 240, 490, 32, 26, 0);
for (const y of [52.5, 126.5]) rim(59, y, 68, 68, 34, 10, 18, true);

let yaw = 28;
let tilt = -9;
let drag;
function turn(angle, pitch) {
  yaw = angle;
  tilt = Math.max(-65, Math.min(65, pitch));
  handset.style.transform = `rotateX(${tilt}deg) rotateY(${yaw}deg)`;
  for (const button of views) {
    const target = Number(button.dataset.yaw);
    button.setAttribute('aria-pressed', (yaw - target) % 360 === 0 && tilt === (target === 28 ? -9 : 0));
  }
}
turn(yaw, tilt);
for (const button of views) {
  button.onclick = () => {
    const target = Number(button.dataset.yaw);
    turn(target + 360 * Math.round((yaw - target) / 360), target === 28 ? -9 : 0);
  };
}
viewer.addEventListener('keydown', event => {
  const steps = {ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, 12], ArrowDown: [0, -12]};
  const step = steps[event.key];
  if (!step) return;
  event.preventDefault();
  turn(yaw + step[0], tilt + step[1]);
});
viewer.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  viewer.setPointerCapture(event.pointerId);
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY, yaw, tilt};
  viewer.classList.add('turning');
});
viewer.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  turn(drag.yaw + (event.clientX - drag.x) * .85, drag.tilt - (event.clientY - drag.y) * .45);
});
viewer.addEventListener('lostpointercapture', event => {
  if (drag?.id !== event.pointerId) return;
  drag = null;
  viewer.classList.remove('turning');
});
