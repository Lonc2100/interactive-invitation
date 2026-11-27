const flight = window.frameElement?.inviteRoute;
const preview = new URLSearchParams(location.search).has('preview');
const select = selector => document.querySelector(selector);
const spread = select('.travel-spread');
const baseMap = select('.map-paper');
const paths = select('.chart-paths');
const pins = select('.chart-pins');
const plane = select('.chart-plane');
const prints = select('.travel-prints');
const modes = select('.travel-modes');
const start = select('[data-testid="flight-start"]');
const proceed = select('[data-testid="flight-continue"]');
const status = select('[role="status"]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const planeReady = new Image();
planeReady.src = 'airplane-cutout.webp';

const width = 1000;
const height = 562.5;
const radians = Math.PI / 180;
const wrap = x => ((x % width) + width) % width;
const artwork = {
  china: { file: 'printed-china-map.webp', extent: [69, 140, 15, 57], label: '中国旅行地图' },
  world: { file: 'printed-world-map-hd.webp', extent: [-180, 180, -85, 85], label: '世界旅行地图' },
};
const variants = new Map([flight?.itinerary, flight?.alternate].filter(Boolean).map(route => [route.mapMode, route]));
let itinerary;
let points;
let legs;
let callback;
let run = 0;

function project([lon, lat]) {
  const [west, east, south, north] = artwork[itinerary.mapMode].extent;
  return [(lon - west) / (east - west) * width, (north - lat) / (north - south) * height];
}

function vector([lon, lat]) {
  return [Math.cos(lat * radians) * Math.cos(lon * radians), Math.cos(lat * radians) * Math.sin(lon * radians), Math.sin(lat * radians)];
}

// Follow the shorter great-circle arc between two geographical points.
function flightLeg(from, to) {
  const a = vector(from);
  const b = vector(to);
  const angle = Math.acos(Math.max(-1, Math.min(1, a.reduce((dot, value, i) => dot + value * b[i], 0))));
  const denominator = Math.sin(angle);
  let previous = project(from)[0];
  return Array.from({ length: 81 }, (_, index) => {
    const t = index / 80;
    const [x, y, z] = a.map((value, i) => denominator > 1e-6
      ? (value * Math.sin((1 - t) * angle) + b[i] * Math.sin(t * angle)) / denominator
      : value * (1 - t) + b[i] * t);
    const point = project([Math.atan2(y, x) / radians, Math.atan2(z, Math.hypot(x, y)) / radians]);
    if (itinerary.mapMode === 'world') point[0] += Math.round((previous - point[0]) / width) * width;
    previous = point[0];
    return point;
  });
}

function svg(name, attributes = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function setPlane([x, y], angle = 0, opacity = 1) {
  if (itinerary.mapMode === 'world') x = wrap(x);
  plane.setAttribute('transform', `translate(${x} ${y}) rotate(${angle / radians + 16})`);
  plane.style.opacity = opacity;
}

function placePins() {
  const labels = [];
  const stopPins = itinerary.stops.map(({ city }, index) => {
    const [x, y] = points[index];
    const group = svg('g');
    const labelX = Math.max(54, Math.min(width - 54, x));
    let labelY = y < 60 ? y + 42 : y - 18;
    // Adjacent stops still keep their exact pin locations. Move the paper labels away from each other.
    for (const [otherX, otherY] of labels) {
      if (Math.abs(labelX - otherX) < 93 && Math.abs(labelY - otherY) < 39) labelY = otherY + 40;
    }
    labels.push([labelX, labelY]);
    const label = svg('text', { x: labelX, y: labelY });
    label.textContent = city;
    group.append(svg('circle', { cx: x, cy: y, r: 6 }), label);
    return group;
  });
  pins.replaceChildren(...stopPins);
}

function placePrints() {
  const cards = itinerary.stops.map(({ city, caption, photo }, index) => {
    const card = document.createElement('figure');
    card.className = 'travel-print';
    card.dataset.testid = 'travel-polaroid';
    card.style.setProperty('--tilt', `${[-4, 1.5, 4, -2.5, 2.5, -3][index]}deg`);
    card.style.visibility = 'hidden';
    const img = new Image();
    img.src = photo.src;
    img.alt = photo.label;
    img.style.objectPosition = photo.position;
    const note = document.createElement('figcaption');
    const title = document.createElement('strong');
    title.textContent = city;
    note.append(title, caption);
    card.append(img, note);
    return card;
  });
  prints.style.setProperty('--columns', cards.length);
  prints.toggleAttribute('data-many', cards.length > 3);
  prints.replaceChildren(...cards);
}

function choose(mode) {
  run++;
  itinerary = variants.get(mode);
  spread.dataset.mapMode = mode;
  spread.dataset.phase = 'ready';
  const { file, label } = artwork[mode];
  baseMap.src = file;
  baseMap.alt = label;
  points = itinerary.stops.map(stop => project(stop.coordinates));
  legs = itinerary.stops.slice(1).map((stop, index) => flightLeg(itinerary.stops[index].coordinates, stop.coordinates));
  paths.replaceChildren(...legs.map(leg => {
    const group = svg('g');
    for (const shift of (mode === 'world' ? [-width, 0, width] : [0])) {
      const d = leg.map(([x, y], index) => `${index ? 'L' : 'M'}${(x + shift).toFixed(2)} ${y.toFixed(2)}`).join(' ');
      group.append(svg('path', { d, 'data-pending': '' }));
    }
    return group;
  }));
  placePins();
  placePrints();
  setPlane(points[0]);
  for (const button of modes.children) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  start.textContent = '让飞机出发';
  start.disabled = false;
  proceed.disabled = false;
  proceed.hidden = true;
}

function arrive(index, animate) {
  pins.children[index].toggleAttribute('data-arrived', true);
  const print = prints.children[index];
  print.style.visibility = 'visible';
  print.toggleAttribute('data-arrival', animate);
  if (index > 0) for (const line of paths.children[index - 1].children) line.removeAttribute('data-pending');
  status.textContent = `抵达${itinerary.stops[index].city}`;
  if (animate) parent.postMessage({ type: 'journey-flight', phase: `stop-${index}-arrived` }, location.origin);
}

function complete() {
  spread.dataset.phase = 'complete';
  start.disabled = false;
  start.textContent = '再飞一次';
  proceed.hidden = !callback;
}

function traverse(leg, sequence) {
  if (reduced.matches) return Promise.resolve(sequence === run);
  const startAt = performance.now();
  const span = leg.reduce((length, point, index) => index
    ? length + Math.hypot(point[0] - leg[index - 1][0], point[1] - leg[index - 1][1]) : 0, 0);
  const duration = Math.min(2400, 850 + span * 2.4);
  return new Promise(resolve => {
    function draw(now) {
      if (sequence !== run) { resolve(false); return; }
      const t = Math.max(0, Math.min(leg.length - 1, (now - startAt) / duration * (leg.length - 1)));
      const index = Math.min(leg.length - 2, Math.floor(t));
      const [x, y] = leg[index];
      const [nextX, nextY] = leg[index + 1];
      setPlane([x + (nextX - x) * (t - index), y + (nextY - y) * (t - index)], Math.atan2(nextY - y, nextX - x));
      if (t < leg.length - 1) requestAnimationFrame(draw);
      else resolve(true);
    }
    requestAnimationFrame(draw);
  });
}

async function play() {
  choose(itinerary.mapMode);
  const sequence = run;
  start.disabled = true;
  spread.dataset.phase = 'flying';
  parent.postMessage({ type: 'journey-flight', phase: 'flying' }, location.origin);
  for (const [index, point] of points.entries()) {
    if (index && !(await traverse(legs[index - 1], sequence))) return;
    if (sequence !== run) return;
    if (reduced.matches) setPlane(point);
    arrive(index, true);
    if (!reduced.matches && index < points.length - 1) await new Promise(resolve => setTimeout(resolve, 590));
    if (sequence !== run) return;
  }
  complete();
}

function showResult() {
  points.forEach((_, index) => arrive(index, false));
  setPlane(points.at(-1));
  complete();
}

if (variants.size) {
  spread.toggleAttribute('data-preview', preview);
  choose(flight.itinerary.mapMode);
  modes.hidden = preview || variants.size < 2;
  modes.addEventListener('click', event => {
    const mode = event.target.closest('button')?.dataset.mode;
    if (mode && mode !== itinerary.mapMode && variants.has(mode)) choose(mode);
  });
  start.addEventListener('click', play);
  proceed.addEventListener('click', () => {
    const finish = callback;
    callback = undefined;
    proceed.disabled = true;
    finish?.();
  });
  window.ticketFlight = {
    ready: () => baseMap.naturalWidth > 0 && planeReady.naturalWidth > 0,
    entryPose() {
      const chart = baseMap.getBoundingClientRect();
      const [x, y] = points[0];
      return { x: (chart.left + x / width * chart.width) / innerWidth,
        y: (chart.top + y / height * chart.height) / innerHeight, angle: 0, planeWidth: chart.width * .044 };
    },
    preview(entry) { setPlane(points[0], entry.angle, entry.alpha); },
    begin(entry, finish) {
      callback = finish;
      void play();
    },
    resume(finish) {
      callback = preview ? undefined : finish;
      if (preview) showResult();
      else start.focus({ preventScroll: true });
    },
    reset() {
      callback = undefined;
      proceed.disabled = false;
      choose(flight.itinerary.mapMode);
    },
  };
}
