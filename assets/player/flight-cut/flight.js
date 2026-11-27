(() => {
  'use strict';

  const width = 1280;
  const height = 720;
  const stage = document.querySelector('#stage');
  const canvas = document.querySelector('#world');
  const ctx = canvas.getContext('2d');
  const launch = document.querySelector('#launch');
  const replay = document.querySelector('#replay');
  const status = document.querySelector('#flight-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const embedded = new URLSearchParams(location.search).has('embedded');
  const invite = window.frameElement?.inviteRoute;
  if (!invite) return;
  const depart = invite.depart;
  const transfer = invite.transfer;
  const arrive = invite.arrive;
  const portraitScreen = matchMedia('(orientation: portrait)');
  if (embedded) stage.dataset.embedded = '';
  const usesPortraitCamera = () => embedded && portraitScreen.matches;
  const paper = new Image();
  const map = new Image();
  const airplaneArt = new Image();
  const airplaneSprite = document.createElement('canvas');
  // Approximate anchors on the supplied artwork, in its original 1672 × 941 pixels.
  const worldView = { x: 0, y: 0, w: 1672, h: 941 };
  const chinaView = { x: 995, y: 197, w: 665, h: 665 * height / width };
  const stops = {
    dezhou: { location: [1365, 348], offset: [-23, 9] },
    cangzhou: { location: [1370, 339], offset: [19, -11] },
    jilin: { location: [1421, 305], offset: [10, -8] },
    foshan: { location: [1350, 438], offset: [12, 9] },
    guilin: { location: [1331, 425], offset: [-15, 5] },
    chongqing: { location: [1314, 399], offset: [-14, 14] },
    hangzhou: { location: [1384, 392], offset: [15, 3] },
  };
  function mapPoint([x, y], view = chinaView) {
    return [(x - view.x) / view.w * width, (y - view.y) / view.h * height];
  }
  for (const stop of Object.values(stops)) stop.point = mapPoint(stop.location);
  const origins = [
    { id: 'jilin', name: '', bend: 48, cutout: 'jilin-torn' },
    { id: 'cangzhou', name: '', bend: -60, cutout: 'cangzhou-torn' },
    { id: 'foshan', name: '', bend: 48, cutout: 'foshan-torn' },
    { id: 'guilin', name: '', bend: -63, cutout: 'guilin-torn' },
  ];
  if (invite) origins.forEach((stop, index) => { stop.name = invite.stops[index]; });
  const travelers = [
    { color: '#527d81', hair: '#41332c', skin: '#f1be9d', longHair: false },
    { color: '#b86251', hair: '#2d2828', skin: '#f1c4a4', longHair: true },
    { color: '#6d874a', hair: '#4c392a', skin: '#e4ae8b', longHair: false },
    { color: '#db9c4f', hair: '#3b2829', skin: '#f2c3a6', longHair: true },
  ];
  function loadPhoto(name, index) {
    const photo = new Image();
    photo.src = invite ? invite.photos[index] : 'photos/' + name + '.webp';
    return photo;
  }
  const portraits = origins.map((origin, index) => loadPhoto(origin.id, index));
  const portraitCutouts = origins.map(origin => !invite && origin.cutout ? loadPhoto(origin.cutout) : null);
  const dezhouPortrait = loadPhoto('dezhou-torn', 4);
  const focusEnd = 1430;
  const ticketApproach = 700;
  const readyToFly = 165;
  const arrivalTime = 980;
  const pickupDuration = 2050;
  const dezhouPortraitStart = focusEnd + origins.length * pickupDuration;
  const gatherDuration = dezhouPortraitStart + 1600;
  const flightStart = 370;
  const flightEnd = 2810;
  const landingEnd = flightEnd + 440;
  const trainStart = 550;
  const trainEnd = 2580;
  const totalTrain = 2820;
  const startPose = [997, 439];
  const dezhouPose = [stops.dezhou.point[0] - 67, stops.dezhou.point[1] - 31];
  const mainPlaneSize = 1.18;
  const pickupPlaneSize = .72;
  const pickupPlaneLift = 13;
  const pickupPortraitLift = 62;
  const seaInk = '#406486';
  const flightInk = '#48372a';
  const railInk = '#355e7b';
  let scene = 'ready';
  let time = 0;
  let animation = 0;
  let virtualAspect = 1;
  let camera;
  let launchPoint;

  const airliner = new Path2D('M 54 0 Q 52 -5 41 -6 L 11 -6 L -16 -40 L -24 -40 L -12 -10 L -24 -10 L -26 -6 L -41 -5 L -53 -20 L -59 -20 L -53 -4 L -59 0 L -53 4 L -59 20 L -53 20 L -41 5 L -26 6 L -24 10 L -12 10 L -24 40 L -16 40 L 11 6 L 41 6 Q 52 5 54 0 Z');
  // The original drawing has a white page. This stencil removes the page around
  // the closed silhouette while keeping the original pen marks and paper body.
  const airplaneCutout = new Path2D(
    'M 43 119 Q 47 101 58 106 L 84 116 Q 92 98 100 102 Q 105 104 99 112 ' +
    'L 144 95 Q 111 91 106 87 Q 100 75 119 73 Q 138 72 168 77 ' +
    'Q 220 55 254 55 Q 280 53 281 66 Q 279 78 241 97 ' +
    'L 183 125 Q 153 161 122 178 Q 107 185 105 179 Q 105 170 137 141 ' +
    'L 90 158 Q 77 172 70 173 Q 65 171 70 156 Q 54 142 43 119 Z',
  );

  function prepareAirplane() {
    airplaneSprite.width = airplaneArt.naturalWidth;
    airplaneSprite.height = airplaneArt.naturalHeight;
    const surface = airplaneSprite.getContext('2d');
    surface.clip(airplaneCutout);
    surface.fillStyle = '#fff4df';
    surface.fillRect(0, 0, airplaneSprite.width, airplaneSprite.height);
    surface.globalCompositeOperation = 'multiply';
    surface.drawImage(airplaneArt, 0, 0);
  }

  function drawShadow(x, y, angle, size, darkness) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(virtualAspect, 1);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.fillStyle = '#423a34';
    ctx.shadowColor = '#302c2860';
    ctx.shadowBlur = size < 2 ? 3.3 : 1;
    ctx.globalAlpha = darkness;
    ctx.fill(airliner);
    ctx.restore();
  }

  function drawPlane(x, y, angle, size, opacity = 1, squash = 0) {
    if (!airplaneArt.naturalWidth || opacity <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(virtualAspect, 1);
    ctx.rotate(angle + .27);
    ctx.scale(size * (1 + squash * .10), size * (1 - squash * .15));
    ctx.globalAlpha = opacity;
    ctx.shadowColor = '#49332760';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.drawImage(airplaneSprite, -73, -49, 130, 88);
    ctx.restore();
  }

  const mix = (a, b, portion) => a + (b - a) * portion;
  const clamp = value => Math.max(0, Math.min(1, value));
  const progress = (value, first, last) => clamp((value - first) / (last - first));
  const smooth = value => value * value * (3 - 2 * value);
  const between = (a, b, portion) => [mix(a[0], b[0], portion), mix(a[1], b[1], portion)];

  function curve(a, b, c, d) {
    return portion => {
      const left = between(between(a, b, portion), between(b, c, portion), portion);
      const right = between(between(b, c, portion), between(c, d, portion), portion);
      return between(left, right, portion);
    };
  }

  function routeToDezhou(origin) {
    const a = stops[origin.id].point;
    const d = stops.dezhou.point;
    const b = between(a, d, .28);
    const c = between(a, d, .72);
    return curve(a, [b[0] + origin.bend, b[1] - 10], [c[0] + origin.bend * .66, c[1] + 11], d);
  }

  const gatherings = origins.map(routeToDezhou);
  // One loose loop on the shared leg, like a single pen gesture between the pins.
  const loopEntry = [545, 337];
  const loopTop = [528, 267];
  const loopExit = [572, 327];
  const flightStrokes = [
    curve(stops.dezhou.point, [662, 283], [642, 354], loopEntry),
    curve(loopEntry, [457, 322], [464, 258], loopTop),
    curve(loopTop, [584, 273], [597, 296], loopExit),
    curve(loopExit, [552, 355], [561, 379], stops.chongqing.point),
  ];
  const flight = portion => {
    const t = portion * flightStrokes.length;
    const index = Math.min(flightStrokes.length - 1, Math.floor(t));
    return flightStrokes[index](t - index);
  };
  const railway = curve(stops.chongqing.point, mapPoint([1336, 414]), mapPoint([1360, 406]), stops.hangzhou.point);
  // Loose editorial circle, deliberately outside the land detail.
  const chinaCircle = new Path2D(
    'M 1428 291 C 1407 256 1351 249 1297 255 C 1225 257 1169 282 1152 315 ' +
    'C 1137 353 1178 405 1224 431 C 1279 460 1340 463 1395 445 ' +
    'C 1449 426 1471 383 1464 346 C 1459 319 1449 300 1432 286',
  );

  function drawMap(focus = 1) {
    ctx.fillStyle = '#17424a';
    if (camera) ctx.fillRect(camera.x, camera.y, camera.w, camera.h);
    else ctx.fillRect(0, 0, width, height);
    if (!map.naturalWidth) return;
    const view = {
      x: mix(worldView.x, chinaView.x, focus),
      y: mix(worldView.y, chinaView.y, focus),
      w: mix(worldView.w, chinaView.w, focus),
      h: mix(worldView.h, chinaView.h, focus),
    };
    ctx.imageSmoothingQuality = 'high';
    if (camera) {
      const unit = width / view.w;
      // Paint beyond the old wide crop so the portrait camera can travel over the same map.
      ctx.drawImage(map, -view.x * unit, -view.y * unit, map.naturalWidth * unit, map.naturalHeight * unit);
      return;
    }
    ctx.drawImage(map, view.x, view.y, view.w, view.h, 0, 0, width, height);
    if (embedded) return;
    ctx.save();
    const scale = width / view.w;
    ctx.scale(scale, height / view.h);
    ctx.translate(-view.x, -view.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = mix(.80, .56, focus);
    ctx.strokeStyle = '#fff0cc';
    ctx.lineWidth = 5 / scale;
    ctx.stroke(chinaCircle);
    ctx.strokeStyle = '#ad5338';
    ctx.lineWidth = 2.6 / scale;
    ctx.stroke(chinaCircle);
    ctx.restore();
  }

  function drawWorld(t) {
    const lift = smooth(progress(t, 105, 340));
    const squeeze = Math.sin(Math.PI * progress(t, 0, 165));
    const focus = smooth(progress(t, 240, focusEnd));
    const away = smooth(progress(t, 410, 1230));
    const [x, y] = between(startPose, [startPose[0] + 130, startPose[1] - 160], away);
    drawMap(focus);
    drawShadow(x + 19 * virtualAspect, y + 43, -.36, 1.03, .45 * (1 - away));
    const wake = 1 - smooth(progress(t, 370, 715));
    drawInkTicks([startPose[0] - 54 * virtualAspect, startPose[1] + 7], lift * wake, -.32);
    drawPlane(x - 10 * squeeze, y - 32 * lift + 5 * squeeze,
      -.34 - .28 * lift + .15 * squeeze, mainPlaneSize, 1 - away, squeeze);
  }

  function drawInkTicks(point, alpha, angle = 0) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.translate(...point);
    ctx.scale(virtualAspect, 1);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#fff0cb';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-17, -14);
    ctx.quadraticCurveTo(-11, -14, -8, -10);
    ctx.moveTo(-24, -3);
    ctx.quadraticCurveTo(-15, -4, -9, -3);
    ctx.moveTo(-17, 8);
    ctx.lineTo(-10, 5);
    ctx.stroke();
    ctx.restore();
  }

  function drawPin(stop, active, tap = 0) {
    const [x, y] = stop.point;
    const [dx, dy] = stop.offset;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(virtualAspect, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#6c5140';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, dy);
    ctx.stroke();
    ctx.translate(dx, dy - tap * 6);
    const size = active ? 1.32 : 1;
    ctx.scale(size * (1 + tap * .11), size * (1 - tap * .10));
    ctx.translate(0, -12);
    ctx.beginPath();
    ctx.moveTo(0, 13);
    ctx.bezierCurveTo(-7, 5, -13, 0, -10, -7);
    ctx.bezierCurveTo(-7, -14, 1, -14, 6, -11);
    ctx.bezierCurveTo(17, -5, 7, 6, 0, 13);
    ctx.fillStyle = active ? '#e5a179' : '#f8ebce';
    ctx.fill();
    ctx.strokeStyle = '#453529';
    ctx.lineWidth = 1.95;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-.7, -4.9, 4.65, 4.2, -.28, 0, Math.PI * 2);
    ctx.fillStyle = '#f9e9c8';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawPins(active = '', tap = 0) {
    for (const [name, stop] of Object.entries(stops)) drawPin(stop, name === active, name === active ? tap : 0);
    if (!invite) return;
    const names = { dezhou: depart, chongqing: transfer, hangzhou: arrive };
    for (const stop of origins) names[stop.id] = stop.name;
    ctx.save();
    ctx.font = '25px "Invite Brush", "Spring Pen", cursive';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#f5ebd4';
    ctx.fillStyle = '#513629';
    for (const [name, stop] of Object.entries(stops)) {
      if (active !== name && !['dezhou', 'chongqing', 'hangzhou'].includes(name)) continue;
      const [x, y] = stop.point;
      const [dx, dy] = stop.offset;
      ctx.strokeText(names[name], x + dx, y + dy + 21);
      ctx.fillText(names[name], x + dx, y + dy + 21);
    }
    ctx.restore();
  }

  function trace(route, until, offset = 0) {
    const samples = Math.max(1, Math.ceil(until * 60));
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const t = until * i / samples;
      const point = route(t);
      const angle = headingAt(route, t);
      const x = point[0] - Math.sin(angle) * offset;
      const y = point[1] + Math.cos(angle) * offset;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }

  function drawTrail(route, until, color, thickness = 3) {
    if (until <= 0) return;
    ctx.save();
    const steps = Math.max(1, Math.ceil(until * 115));
    ctx.beginPath();
    for (let index = 0; index <= steps; index++) {
      const t = until * index / steps;
      const [x, y] = route(t);
      const wobble = Math.sin(t * 93) * .81 + Math.sin(t * 153) * .35;
      const angle = headingAt(route, t);
      const coordinates = [x - Math.sin(angle) * wobble, y + Math.cos(angle) * wobble];
      if (index === 0) ctx.moveTo(...coordinates);
      else ctx.lineTo(...coordinates);
    }
    ctx.setLineDash([9, 7, 12, 8, 7, 6, 10, 9]);
    ctx.lineCap = 'round';
    ctx.lineWidth = thickness + 2.7;
    ctx.strokeStyle = '#fff4df92';
    ctx.stroke();
    ctx.lineWidth = thickness;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }

  function headingAt(route, at) {
    const [ax, ay] = route(Math.max(0, at - .006));
    const [bx, by] = route(Math.min(1, at + .006));
    return Math.atan2(by - ay, bx - ax);
  }

  function bounce(elapsed, duration) {
    const t = progress(elapsed, 0, duration);
    return Math.sin(Math.PI * t) * (1 - .65 * t);
  }

  function sticker(person, point, size, alpha = 1, horizontal = virtualAspect) {
    ctx.save();
    ctx.translate(...point);
    ctx.scale(horizontal * size, size);
    ctx.rotate(person.longHair ? -.13 : .09);
    ctx.globalAlpha *= alpha;
    ctx.shadowColor = '#53332362';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#fff1db';
    ctx.beginPath();
    ctx.moveTo(-20, 13);
    ctx.bezierCurveTo(-26, -10, -13, -26, 0, -27);
    ctx.bezierCurveTo(20, -26, 27, -9, 20, 14);
    ctx.bezierCurveTo(35, 21, 25, 31, 15, 26);
    ctx.lineTo(-13, 27);
    ctx.bezierCurveTo(-27, 30, -32, 21, -20, 13);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = person.color;
    ctx.beginPath();
    ctx.ellipse(0, 15.9, 18, 8, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = person.hair;
    ctx.beginPath();
    ctx.ellipse(0, -7, 15.8, person.longHair ? 15.7 : 12, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = person.skin;
    ctx.beginPath();
    ctx.ellipse(0, -4, 11.4, 12.4, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = person.hair;
    ctx.lineWidth = 1.65;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.lineTo(-4, -2.8);
    ctx.moveTo(4, -4);
    ctx.lineTo(4, -2.8);
    ctx.moveTo(-2, 2.5);
    ctx.quadraticCurveTo(0, 5.8, 2.3, 2.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawPhoto(image, x, y, w, h) {
    if (!image.naturalWidth) return;
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const sourceWidth = w / scale;
    const sourceHeight = h / scale;
    ctx.drawImage(image, (image.naturalWidth - sourceWidth) / 2,
      (image.naturalHeight - sourceHeight) / 2, sourceWidth, sourceHeight, x, y, w, h);
  }

  function printCard(image, point, size, angle, flip, alpha, front = null, cutout = null) {
    const [x, y] = point;
    const [w, h] = size;
    const turn = flip * Math.PI;
    const swing = Math.sin(turn);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(virtualAspect, 1);
    ctx.rotate(angle);
    ctx.transform(Math.max(.018, Math.abs(Math.cos(turn))), swing * .11, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = '#21150f78';
    ctx.shadowBlur = 8 + 6 * swing;
    ctx.shadowOffsetY = 4 + 5 * swing;
    if (flip >= .5 && cutout?.naturalWidth) {
      const scale = Math.min(w * 1.13 / cutout.naturalWidth, h * 1.13 / cutout.naturalHeight);
      const cutoutHeight = cutout.naturalHeight * scale;
      const cutoutWidth = cutout.naturalWidth * scale;
      ctx.drawImage(cutout, -cutoutWidth / 2, -cutoutHeight / 2, cutoutWidth, cutoutHeight);
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#f7edda';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';
    if (flip >= .5) {
      const margin = w * .057;
      ctx.fillStyle = '#b7a891';
      ctx.fillRect(-w / 2 + margin, -h / 2 + margin, w - 2 * margin, h - 3.3 * margin);
      drawPhoto(image, -w / 2 + margin, -h / 2 + margin, w - 2 * margin, h - 3.3 * margin);
    } else if (front) {
      sticker(front, [0, 0], 1.1, 1, 1);
    } else if (paper.naturalWidth) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha *= .58;
      ctx.drawImage(paper, -w / 2, -h / 2, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha;
    }
    if (swing > .005) {
      ctx.fillStyle = `rgba(83, 54, 37, ${swing * .22})`;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }

  const portraitSlots = [
    { point: [420, 244], tilt: -.13 },
    { point: [535, 234], tilt: .09 },
    { point: [410, 368], tilt: -.07 },
    { point: [531, 361], tilt: .12 },
  ];
  const portraitSize = [91, 104];
  const dezhouPortraitPoint = [644, 275];

  function settledPortrait(index, point = portraitSlots[index].point,
    angle = portraitSlots[index].tilt, alpha = 1) {
    printCard(portraits[index], point, portraitSize, angle, 1, alpha, null, portraitCutouts[index]);
  }

  function drawDezhouPortrait(point, tilt, alpha, flip = 1) {
    printCard(dezhouPortrait, point, portraitSize, tilt, flip, alpha, null, dezhouPortrait);
  }

  function followRoute(route, position, amount) {
    if (camera) return;
    // A single camera transforms the geography, pins, trail and aircraft together.
    const [x,y] = between([width * .50, height * .47], route(position), .43);
    const scale = 1 + .076 * amount;
    ctx.translate(x * (1 - scale), y * (1 - scale));
    ctx.scale(scale, scale);
  }

  function drawGather(t, fromTicket = false) {
    if (t < focusEnd) {
      drawWorld(t);
      return;
    }
    const localTime = t - focusEnd;
    const pickup = Math.floor(localTime / pickupDuration);
    const elapsed = localTime % pickupDuration;
    ctx.save();
    if (pickup < origins.length) {
      const follow = smooth(progress(elapsed, readyToFly, 435)) * (1 - smooth(progress(elapsed, 500, 930)));
      followRoute(gatherings[pickup], smooth(progress(elapsed, readyToFly, arrivalTime)), follow);
    }
    drawMap();
    for (const [index, route] of gatherings.entries()) {
      if (index < pickup) drawTrail(route, 1, '#405e72a1', 1.9);
      else if (index === pickup) {
        drawTrail(route, smooth(progress(elapsed, readyToFly, arrivalTime)), seaInk, 3.6);
      }
    }

    if (t < dezhouPortraitStart) {
      const moving = gatherings[pickup];
      const position = smooth(progress(elapsed, readyToFly, arrivalTime));
      const [x, y] = moving(position);
      const arrived = elapsed >= arrivalTime;
      const tap = arrived ? bounce(elapsed - arrivalTime, 290) : 0;
      drawPins(arrived ? 'dezhou' : origins[pickup].id, tap);
      for (let index = 0; index < pickup; index++) settledPortrait(index);
      if (arrived) {
        const atStop = elapsed - arrivalTime;
        const flip = smooth(progress(atStop, 90, 430));
        const tuck = smooth(progress(atStop, 650, 970));
        const appear = smooth(progress(atStop, 0, 115));
        const slot = portraitSlots[pickup];
        const portrait = [x, y - pickupPortraitLift - tap * 7];
        const center = between(portrait, slot.point, tuck);
        const size = [mix(66, portraitSize[0], appear), mix(74, portraitSize[1], appear)];
        drawPlane(x, y - pickupPlaneLift - tap * 8, headingAt(moving, 1), pickupPlaneSize, 1 - appear, tap);
        if (atStop < 90) sticker(travelers[pickup], portrait, .67, 1 - appear);
        printCard(portraits[pickup], center, size, mix(-.035, slot.tilt, tuck),
          flip, appear, travelers[pickup], portraitCutouts[pickup]);
      } else {
        const alpha = fromTicket && pickup === 0 ? 1 : smooth(progress(elapsed, 0, 105));
        const inAir = Math.sin(position * Math.PI);
        const bob = Math.sin(position * Math.PI * 4) * inAir * 5;
        const rise = inAir * 13 - bob;
        drawPlane(x, y - pickupPlaneLift - rise, headingAt(moving, position) + bob * .025, pickupPlaneSize, alpha);
        sticker(travelers[pickup], [x, y - pickupPortraitLift - rise], .67, alpha);
      }
      ctx.restore();
      return;
    }

    drawPins('dezhou');
    for (const index of portraits.keys()) settledPortrait(index);
    const arrival = t - dezhouPortraitStart;
    const appear = smooth(progress(arrival, 0, 190));
    const [x, y] = stops.dezhou.point;
    drawDezhouPortrait(between([x, y - pickupPortraitLift], dezhouPortraitPoint, smooth(progress(arrival, 90, 480))),
      .10, appear, smooth(progress(arrival, 0, 310)));
    ctx.restore();
  }

  function drawCompletedGather() {
    for (const route of gatherings) drawTrail(route, 1, '#4d6c8374', 1.8);
  }

  function drawFlight(t) {
    const movement = smooth(progress(t, flightStart, flightEnd));
    const follow = smooth(progress(t, 430, 1140)) * (1 - smooth(progress(t, 1470, 2680)));
    ctx.save();
    followRoute(flight, movement, follow);
    drawMap();
    drawCompletedGather();
    drawTrail(flight, movement, flightInk, 4.8);
    const tap = t >= flightEnd ? bounce(t - flightEnd, 360) : 0;
    drawPins(movement > .89 ? 'chongqing' : 'dezhou', tap);
    const [x, y] = flight(movement);
    const heading = headingAt(flight, movement);
    const lift = Math.sin(movement * Math.PI);
    const merge = smooth(progress(t, 0, flightStart));
    const windup = Math.sin(Math.PI * progress(t, 0, flightStart));
    const bob = Math.sin(movement * Math.PI * 8) * lift * 6;
    const plane = between(dezhouPose, [x, y - 12 - lift * 15 + bob], merge);
    if (t < flightEnd) {
      const delta = Math.atan2(Math.sin(heading + .34), Math.cos(heading + .34));
      const facing = -.34 + delta * merge + bob * .018;
      plane[0] += windup * 13 * virtualAspect;
      plane[1] += windup * 4;
      drawShadow(plane[0] + (10 + lift * 15) * virtualAspect, plane[1] + 21 + lift * 26, facing, .77 + .25 * lift, .35);
      drawInkTicks([plane[0] - 54 * Math.cos(facing) * virtualAspect, plane[1] - 54 * Math.sin(facing)],
        windup * .78, facing);
      drawPlane(plane[0], plane[1], facing, mainPlaneSize, 1, windup);
      ctx.restore();
      return;
    }
    drawShadow(x + 12, y + 10, heading, .62, .32 * (1 - progress(t, flightEnd, landingEnd)));
    drawPlane(x, y - 12 - tap * 12, heading - tap * .16, mainPlaneSize, 1 - progress(t, flightEnd, flightEnd + 300), tap);
    ctx.restore();
  }

  function drawRails(until) {
    if (until <= 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (const offset of [-4.7, 4.7]) {
      trace(railway, until, offset);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = railInk;
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.lineWidth = 1.75;
    ctx.strokeStyle = '#668b949d';
    ctx.beginPath();
    for (let t = .023; t < until; t += .042) {
      const [x, y] = railway(t);
      const angle = headingAt(railway, t);
      ctx.moveTo(x - Math.sin(angle) * 6.2, y + Math.cos(angle) * 6.2);
      ctx.lineTo(x + Math.sin(angle) * 6.2, y - Math.cos(angle) * 6.2);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawTrain(at, alpha = 1) {
    const point = railway(at);
    ctx.save();
    ctx.translate(...point);
    ctx.scale(virtualAspect, 1);
    ctx.rotate(headingAt(railway, at));
    ctx.globalAlpha = alpha;
    ctx.shadowColor = '#38332a75';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.moveTo(-49, -12);
    ctx.lineTo(23, -12);
    ctx.bezierCurveTo(42, -12, 56, -5, 60, 4);
    ctx.quadraticCurveTo(61, 11, 50, 12);
    ctx.lineTo(-49, 12);
    ctx.quadraticCurveTo(-55, 11, -55, 6);
    ctx.lineTo(-55, -6);
    ctx.quadraticCurveTo(-55, -12, -49, -12);
    ctx.fillStyle = '#fff0d4';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#4c5553';
    ctx.lineWidth = 1.55;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = railInk;
    ctx.fillRect(-55, 4, 117, 4.8);
    ctx.fillStyle = '#38545c';
    for (const x of [-44, -27, -10, 7, 25]) {
      ctx.beginPath();
      ctx.roundRect(x, -7.8, 11.7, 8.6, 2.1);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(41, -7.2);
    ctx.lineTo(51, -3);
    ctx.lineTo(54, 1.3);
    ctx.lineTo(45, 1.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawRail(t) {
    drawMap();
    drawCompletedGather();
    drawTrail(flight, 1, '#6350469c', 2.5);
    const movement = smooth(progress(t, trainStart, trainEnd));
    drawRails(movement);
    drawTrain(movement, smooth(progress(t, 260, trainStart)));
    drawPins(movement > .96 ? 'hangzhou' : 'chongqing');
    if (t >= trainEnd && scene === 'rail') {
      const [x, y] = stops.hangzhou.point;
      const pulse = progress(t, trainEnd, totalTrain);
      ctx.strokeStyle = `rgba(156, 81, 54, ${1 - pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, 10 + pulse * 10, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }

  let ticketEntry;
  let onArrival;
  let arrivalTimer;

  const collectionCenter = [615, 300];
  const collectionWidth = 650;

  function portraitFraming(center, viewWidth) {
    const ratio = stage.clientHeight / Math.max(1, stage.clientWidth);
    const viewHeight = viewWidth * ratio;
    // Keep the crop inside the paper's printed map, including on tall phones.
    const unit = width / chinaView.w;
    const mapTop = -chinaView.y * unit;
    const mapBottom = (worldView.h - chinaView.y) * unit;
    const y = Math.max(mapTop, Math.min(mapBottom - viewHeight, center[1] - viewHeight / 2));
    return { x: Math.min(center[0] - viewWidth / 2, (worldView.w - chinaView.x) * unit - viewWidth),
      y, w: viewWidth, h: viewHeight };
  }

  function pickupFraming(t) {
    const pickup = Math.floor((t - focusEnd) / pickupDuration);
    if (pickup >= origins.length) return portraitFraming(collectionCenter, collectionWidth);
    const elapsed = (t - focusEnd) % pickupDuration;
    const route = gatherings[pickup];
    const travel = smooth(progress(elapsed, readyToFly, arrivalTime));
    const [x, y] = route(travel);
    const close = smooth(progress(elapsed, 0, 430)) * (1 - smooth(progress(elapsed, 1460, pickupDuration)));
    const center = between(collectionCenter, [x, y - 49], close);
    return portraitFraming(center, mix(collectionWidth, 445, close));
  }

  function portraitCamera() {
    if (!usesPortraitCamera()) return null;
    if (scene === 'ready') return portraitFraming(startPose, collectionWidth);
    if (scene === 'gather' && time < focusEnd) {
      const focus = smooth(progress(time, 90, focusEnd));
      return portraitFraming(between(startPose, collectionCenter, focus), collectionWidth);
    }
    if (scene === 'ticket-entry' || (scene === 'from-ticket' && time < ticketApproach)) {
      const first = stops.jilin.point;
      const settle = scene === 'ticket-entry' ? 0 : smooth(progress(time, 180, ticketApproach));
      return portraitFraming(between([first[0] - 27, first[1] - 8], collectionCenter, settle), collectionWidth);
    }
    if (scene === 'from-ticket') return pickupFraming(time + focusEnd - ticketApproach);
    if (scene === 'gather') return pickupFraming(time);
    if (scene === 'flight') {
      const travel = smooth(progress(time, flightStart, flightEnd));
      const follow = smooth(progress(time, 0, flightStart));
      return portraitFraming(between(collectionCenter, flight(travel), follow), mix(collectionWidth, 495, follow));
    }
    if (scene === 'rail' || scene === 'hangzhou') {
      const travel = smooth(progress(scene === 'hangzhou' ? totalTrain : time, trainStart, trainEnd));
      const arrive = smooth(progress(time, trainEnd, totalTrain));
      return portraitFraming(railway(travel), mix(495, 560, arrive));
    }
    return portraitFraming(collectionCenter, collectionWidth);
  }

  function screenPoint([x, y], view) {
    return view ? [(x - view.x) / view.w, (y - view.y) / view.h] : [x / width, y / height];
  }

  function alignLaunch() {
    if (!launchPoint || launch.hidden) return;
    const [x, y] = screenPoint(launchPoint, camera);
    launch.style.setProperty('--launch-x', `${100 * x}%`);
    launch.style.setProperty('--launch-y', `${100 * y}%`);
  }

  function draw() {
    camera = portraitCamera();
    virtualAspect = camera ? 1 : (canvas.height / height) / (canvas.width / width);
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (camera) {
      const x = canvas.width / camera.w;
      const y = canvas.height / camera.h;
      ctx.setTransform(x, 0, 0, y, -camera.x * x, -camera.y * y);
    } else ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    alignLaunch();
    if (scene === 'ready' || scene === 'gather') drawGather(time);
    else if (scene === 'ticket-entry') paintTicketEntry(ticketEntry);
    else if (scene === 'from-ticket') {
      if (time < ticketApproach) paintAfterTicket(time, ticketEntry);
      else drawGather(time + focusEnd - ticketApproach, true);
    }
    else if (scene === 'together-reduced') {
      drawGather(gatherDuration);
    }
    else if (scene === 'dezhou') {
      drawMap();
      drawCompletedGather();
      drawPins('dezhou');
      drawShadow(dezhouPose[0] + 15 * virtualAspect, dezhouPose[1] + 35, -.34, .76, .31);
      drawPlane(...dezhouPose, -.34, mainPlaneSize);
    } else if (scene === 'flight') drawFlight(time);
    else drawRail(scene === 'hangzhou' ? totalTrain : time);
  }

  function fit() {
    const rect = stage.getBoundingClientRect();
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * density));
    canvas.height = Math.max(1, Math.round(rect.height * density));
    draw();
  }

  function setPhase(phase, message) {
    if (stage.dataset.phase === phase) return;
    stage.dataset.phase = phase;
    status.textContent = message;
    if (window.parent !== window) parent.postMessage({ type: 'journey-flight', phase }, location.origin);
  }

  function placeButton(point, label) {
    launchPoint = point;
    launch.setAttribute('aria-label', label);
    launch.hidden = false;
    launch.disabled = false;
    alignLaunch();
  }

  function play(nextScene, duration, paint, end) {
    cancelAnimationFrame(animation);
    scene = nextScene;
    time = 0;
    paint(0);
    let started;
    function step(now) {
      started ??= now;
      time = Math.min(now - started, duration);
      paint(time);
      if (time < duration) animation = requestAnimationFrame(step);
      else end();
    }
    animation = requestAnimationFrame(step);
  }

  function atDezhou() {
    scene = 'dezhou';
    setPhase('dezhou', `五个人已在${depart}到齐。点小飞机飞往${transfer}。`);
    placeButton(dezhouPose, `从${depart}飞往${transfer}`);
    draw();
    launch.focus({ preventScroll: true });
  }

  function gather() {
    setPhase('focusing', '小飞机起飞，地图拉近中国。');
    if (reducedMotion.matches) {
      play('together-reduced', 1700, () => {
        setPhase('dezhou-portrait', `五位朋友在${depart}集合。`);
        draw();
      }, atDezhou);
      return;
    }
    play('gather', gatherDuration, paintGather, atDezhou);
  }

  function paintGather(t) {
    if (t >= dezhouPortraitStart) {
      setPhase('dezhou-portrait', `${depart}的朋友在集合点等大家。`);
    } else if (t >= focusEnd) {
      const localTime = t - focusEnd;
      const origin = origins[Math.floor(localTime / pickupDuration)];
      const landed = localTime % pickupDuration >= arrivalTime;
      setPhase(landed ? origin.id + '-arrived' : origin.id + '-enroute',
        `${origin.name}的朋友${landed ? '已到' : '前往'}${depart}。`);
    }
    draw();
  }

  function fly() {
    setPhase('flying', `五个人从${depart}飞往${transfer}。`);
    if (reducedMotion.matches) {
      rideTrain();
      return;
    }
    play('flight', landingEnd, t => {
      if (t >= flightEnd) setPhase('landing', `飞机已到${transfer}。`);
      draw();
    }, rideTrain);
  }

  function atHangzhou() {
    scene = 'hangzhou';
    setPhase('hangzhou', `高铁已到${arrive}。`);
    draw();
    if (onArrival) {
      const finish = onArrival;
      onArrival = undefined;
      arrivalTimer = setTimeout(finish, reducedMotion.matches ? 400 : 880);
      return;
    }
    replay.hidden = false;
    replay.focus({ preventScroll: true });
  }

  launch.addEventListener('click', () => {
    if (scene !== 'ready' && scene !== 'dezhou') return;
    launch.disabled = true;
    launch.hidden = true;
    if (scene === 'ready') gather();
    else fly();
  });

  function rideTrain() {
    setPhase('rail', `从${transfer}换乘高铁去${arrive}。`);
    if (reducedMotion.matches) {
      atHangzhou();
      return;
    }
    play('rail', totalTrain, draw, atHangzhou);
  }

  function reset() {
    cancelAnimationFrame(animation);
    clearTimeout(arrivalTimer);
    onArrival = undefined;
    time = 0;
    scene = 'ready';
    replay.hidden = true;
    setPhase('ready', '');
    placeButton(startPose, '点小飞机开始旅程');
    draw();
  }

  replay.addEventListener('click', () => {
    if (scene !== 'hangzhou') return;
    reset();
    launch.focus({ preventScroll: true });
  });

  function ticketEntryPose() {
    const [x, y] = stops.jilin.point;
    const worldX = x + 16;
    const worldY = y - 44;
    const view = usesPortraitCamera() ? portraitFraming([x - 27, y - 8], collectionWidth) : null;
    const [screenX, screenY] = screenPoint([worldX, worldY], view);
    const size = .88;
    return { x: screenX, y: screenY, worldX, worldY, angle: -Math.PI / 2 + .16,
      size, planeWidth: view ? 111 * size * stage.clientWidth / view.w : undefined, alpha: 1, marker: 1 };
  }

  function ticketMarker(alpha) {
    const [x, y] = stops.jilin.point;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#f8e4bacd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#a85a42';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#9b503d';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function paintTicketEntry({ worldX, worldY, angle, size, alpha, marker }) {
    drawMap();
    ticketMarker(marker);
    drawPlane(worldX, worldY, angle, size, alpha);
  }

  function paintAfterTicket(t, entry) {
    const drift = smooth(progress(t, 165, ticketApproach));
    const pickup = gatherings[0];
    const start = pickup(0);
    const position = between([entry.worldX, entry.worldY],
      [start[0], start[1] - pickupPlaneLift], drift);
    const heading = headingAt(pickup, 0);
    const offsetAngle = Math.atan2(Math.sin(heading - entry.angle), Math.cos(heading - entry.angle));
    drawMap();
    const pins = smooth(progress(t, 275, ticketApproach - 50));
    ticketMarker(1 - pins);
    ctx.save();
    ctx.globalAlpha = pins;
    drawPins('jilin');
    ctx.restore();
    drawPlane(...position, entry.angle + offsetAngle * drift,
      mix(entry.size, pickupPlaneSize, drift));
    sticker(travelers[0], [position[0], position[1] - pickupPortraitLift + pickupPlaneLift],
      .67, smooth(progress(t, 385, ticketApproach)));
  }

  if (embedded) {
    window.ticketFlight = {
      ready: () => map.naturalWidth > 0 && airplaneArt.naturalWidth > 0 && airplaneSprite.width > 1,
      entryPose: ticketEntryPose,
      preview(entry) {
        launch.hidden = true;
        scene = 'ticket-entry';
        ticketEntry = entry;
        draw();
      },
      begin(entry, callback) {
        launch.hidden = true;
        ticketEntry = entry;
        onArrival = callback;
        if (reducedMotion.matches) {
          gather();
          return;
        }
        setPhase('connecting', '地图正在展开。');
        const lead = focusEnd - ticketApproach;
        play('from-ticket', gatherDuration - lead, t => paintGather(t + lead), atDezhou);
      },
      resume(callback) {
        reset();
        onArrival = callback;
        launch.focus({ preventScroll: true });
      },
      reset,
    };
  }

  placeButton(startPose, '点小飞机开始旅程');
  new ResizeObserver(fit).observe(stage);
  paper.addEventListener('load', fit, { once: true });
  paper.src = 'cotton-paper.webp';
  function finishLoading() {
    draw();
    if (scene === 'ready' && map.naturalWidth && airplaneArt.naturalWidth) launch.disabled = false;
  }
  map.addEventListener('load', finishLoading, { once: true });
  airplaneArt.addEventListener('load', () => {
    prepareAirplane();
    finishLoading();
  }, { once: true });
  launch.disabled = true;
  airplaneArt.src = 'airplane-doodle.png';
  map.src = 'printed-world-map.png';
  fit();
})();
