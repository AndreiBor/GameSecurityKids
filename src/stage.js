// Walk poses reuse the painted sprites. The mask edges overlap at the hips and knees.
const limb = (hip, kneeX, kneeY, mask) => ({ hip, kneeX, kneeY, mask });
const cast = {
  lera: {
    ratio: '283 / 560', seam: 65,
    legs: [
      limb('49% 62%', 42, 76, '0 60%, 57% 60%, 58% 66%, 55% 75%, 51% 100%, 0 100%'),
      limb('67% 62%', 64, 77, '57% 60%, 100% 60%, 100% 100%, 51% 100%, 55% 75%, 58% 66%'),
    ],
  },
  stranger: {
    ratio: '244 / 560', seam: 67,
    legs: [
      limb('43% 60%', 34, 76, '0 58%, 51% 58%, 51% 69%, 48% 77%, 44% 100%, 0 100%'),
      limb('66% 61%', 61, 76, '51% 58%, 100% 58%, 100% 100%, 44% 100%, 48% 77%, 51% 69%'),
    ],
  },
  mom: {
    ratio: '221 / 560', seam: 88,
    legs: [
      limb('45% 76%', 43, 87, '0 82%, 51% 82%, 51% 93%, 63% 100%, 0 100%'),
      limb('62% 76%', 57, 87, '51% 82%, 100% 82%, 100% 100%, 63% 100%, 51% 93%'),
    ],
  },
  worker: {
    ratio: '248 / 560', seam: 73,
    legs: [
      limb('47% 65%', 40, 80, '0 64%, 56% 64%, 54% 77%, 49% 100%, 0 100%'),
      limb('68% 66%', 67, 80, '56% 64%, 100% 64%, 100% 100%, 49% 100%, 54% 77%'),
    ],
  },
  hedge: { ratio: '400 / 398' },
  detective: { ratio: '389 / 400' },
  visitor1: {
    ratio: '110 / 320', seam: 63,
    legs: [
      limb('41% 58%', 37, 77, '0 56%, 53% 56%, 51% 100%, 0 100%'),
      limb('65% 58%', 64, 77, '53% 56%, 100% 56%, 100% 100%, 51% 100%'),
    ],
  },
  visitor2: {
    ratio: '116 / 320', seam: 63,
    legs: [
      limb('41% 58%', 37, 77, '0 56%, 53% 56%, 51% 100%, 0 100%'),
      limb('65% 58%', 64, 77, '53% 56%, 100% 56%, 100% 100%, 51% 100%'),
    ],
  },
};

const breeze = (x, y, width, height, anchor, duration) => ({ x, y, width, height, anchor, duration });
const visitor = (name, x, y, size, fromX, fromY, duration, delay) => ({
  name, x, y, size, motion: { fromX, fromY, duration, delay, loop: true },
});

const scenery = {
  park: {
    breeze: [
      breeze(35, 26, 23, 19, '23% 10%', 8),
      breeze(85, 29, 17, 18, '88% 43%', 11),
      breeze(7, 55, 8, 12, '8% 65%', 6),
      breeze(96, 53, 7, 12, '93% 63%', 7),
    ],
    visitors: [
      visitor('visitor1', 69, 48, 6.8, 63, 46, 12, -4),
      visitor('visitor2', 58, 49, 6.5, 65, 46, 13, -2),
    ],
  },
  kiosk: {
    breeze: [
      breeze(34, 26, 23, 18, '19% 8%', 9),
      breeze(85, 27, 16, 16, '96% 35%', 12),
      breeze(5, 57, 9, 15, '5% 67%', 7),
      breeze(95, 72, 8, 15, '97% 84%', 8),
    ],
    visitors: [
      visitor('visitor1', 62, 49, 6.7, 51, 51, 14, -5),
      visitor('visitor2', 53, 52, 7.2, 61, 47, 12, -2),
    ],
  },
  trail: {
    breeze: [
      breeze(34, 26, 22, 19, '15% 23%', 8),
      breeze(85, 28, 17, 18, '89% 45%', 10),
      breeze(8, 51, 9, 13, '9% 65%', 6),
      breeze(94, 58, 10, 13, '94% 72%', 8),
    ],
    visitors: [],
  },
};

const leaves = [
  [17, 36, 11, 7, -1.7, 8, 'olive'],
  [30, 30, 14, 10, -6.2, 9, 'gold'],
  [46, 41, 10, 8, -3.5, 7, 'petal'],
  [68, 31, 11, 15, -9.3, 10, 'olive'],
  [82, 44, 8, 10, -5.9, 7, 'gold'],
  [91, 36, -12, 12, -6.8, 9, 'olive'],
];

const art = (name) => `assets/art/${name}.webp`;
const roleOf = (name) => name === 'detective' ? 'hedge' : name;

function walkCycle(name) {
  const { seam, legs } = cast[name];
  const image = art(name);
  return `
    <div class="walk-cycle">
      ${legs.map(({ hip, kneeX, kneeY, mask }, index) => `
        <div class="walk-leg walk-leg-${index}" style="--hip:${hip};--knee:${kneeX}% ${kneeY}%;--knee-y:${kneeY}%;--leg-mask:polygon(${mask})">
          <img class="walk-thigh" src="${image}" alt="">
          <img class="walk-shin" src="${image}" alt="">
        </div>`).join('')}
      <img class="walk-body" src="${image}" alt="" style="--seam:${seam}%">
    </div>`;
}

function sprite(actor, speaker) {
  const { name, x, y, size, motion } = actor;
  const role = roleOf(name);
  const moving = motion && typeof motion === 'object';
  const movement = moving ? motion.loop ? 'passer' : 'sprite-moving' : motion ?? '';
  let style = `--x:${x}%;--y:${y}%;--size:${size}%;--ratio:${cast[name].ratio};--depth:${y}`;
  if (moving) {
    const scale = 1 + (motion.fromY - y) * .012;
    style += `;--move-x:${(motion.fromX - x) / 100};--move-y:${(motion.fromY - y) / 100};--time:${motion.duration}s`;
    style += `;--start-scale:${scale};--facing:${motion.fromX > x ? -1 : 1};--delay:${motion.delay ?? 0}s`;
  }
  return `
    <div class="sprite ${movement} ${role === speaker ? 'is-talking' : ''}" data-role="${role}" style="${style}">
      <span class="sprite-shadow"></span>
      <img class="sprite-figure" src="${art(name)}" alt="">
      ${moving ? walkCycle(name) : ''}
    </div>`;
}

export function worldView(stage, speaker, detective) {
  const { image, actors } = stage;
  const outside = scenery[image];
  return `
    <div class="scene-world" aria-hidden="true">
      <img class="scene-bg" src="${art(image)}" alt="" width="1440" height="960">
      ${outside ? outside.breeze.map(({ x, y, width, height, anchor, duration }, index) => `
        <div class="wind-patch" style="--mx:${x}%;--my:${y}%;--rx:${width}%;--ry:${height}%;
          --anchor:${anchor};--flutter:${duration}s;--offset:${index * -1.6}s">
          <img class="scene-bg" src="${art(image)}" alt="" width="1440" height="960">
        </div>`).join('') : ''}
      ${outside ? outside.visitors.map((actor) => sprite(actor)).join('') : ''}
      ${actors.map((actor) => sprite(detective && actor.name === 'hedge' ? { ...actor, name: 'detective' } : actor, speaker)).join('')}
      ${outside ? `<div class="wind-leaves">${leaves.map(([x, y, dx, dy, delay, period, tone]) => `
        <i class="wind-leaf ${tone}" style="--x:${x}%;--y:${y}%;--dx:${dx / 100};--dy:${dy / 100};--offset:${delay}s;--period:${period}s"></i>`).join('')}</div>` : ''}
    </div>`;
}
