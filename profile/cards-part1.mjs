/**
 * Card Builders Part 1: Header, About, Stack
 */

import {
  WIDTH_FULL, WIDTH_HALF, COLORS, esc, styleTag, defsTag, rect, circle, text, tspan,
  line, path, g, animate, animateTransform, staggerBegin, squareGrid, pixelText,
  svgWrapper, cardBackground, sampleDataBadge, reducedMotionMedia,
} from './svg-helpers.mjs';

/**
 * Card 1: Header (1280x420)
 * Left: 40x40 mosaic avatar from photo
 * Right: OBLACKX name in 5x7 pixel font, role, location
 */
export function buildHeaderCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_FULL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  // Avatar area: 200x200 at left, 40x40 grid = 5px squares
  const avatarSize = 200;
  const avatarX = 30;
  const avatarY = (H - avatarSize) / 2;
  const gridSize = 40;
  const cellSize = avatarSize / gridSize; // 5px

  // Right side text area
  const textX = avatarX + avatarSize + 40;
  const textY = avatarY + 20;

  // Build avatar grid - using a generated pattern since we don't have the actual photo yet
  // This creates a face-like pattern using the square shades
  const avatarSquares = generateAvatarPattern(gridSize, theme.squares);

  // Animation: random contribution graph -> name appears
  const cycleDuration = 12; // seconds
  const name = config.profile.name; // "OBLACKX"

  // Generate pixel text for name
  const namePixel = pixelText({
    text: name,
    x: textX,
    y: textY,
    squareSize: 6,
    gap: 1,
    fill: theme.text,
    animateIn: true,
  });

  const role = config.profile.role;
  const location = config.profile.location;

  const css = `
    .anim { animation: none; }
    @keyframes sweep {
      0% { opacity: 0; transform: translateX(-20px); }
      50% { opacity: 1; transform: translateX(0); }
      100% { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeInUp {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .name-square { animation: sweep 0.5s ease-out forwards; opacity: 0; }
    .role-text { animation: fadeInUp 0.6s 1.5s ease-out forwards; opacity: 0; }
    .loc-text { animation: fadeInUp 0.6s 1.8s ease-out forwards; opacity: 0; }
    .avatar-cell { animation: fadeInUp 0.3s ease-out forwards; opacity: 0; }
  `;

  // Build avatar grid SVG
  let avatarGridSvg = '';
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const shade = avatarSquares[row][col];
      const x = avatarX + col * cellSize;
      const y = avatarY + row * cellSize;
      const delay = staggerBegin(row * gridSize + col, gridSize * gridSize, 0.1, 0.008);

      if (shade > 0) {
        avatarGridSvg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${theme.squares[shade - 1]}" rx="0.5" class="avatar-cell" style="animation-delay: ${delay};" />`;
      } else {
        avatarGridSvg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${theme.card}" stroke="${theme.border}" stroke-width="0.3" rx="0.5" class="avatar-cell" style="animation-delay: ${delay};" />`;
      }
    }
  }

  // Add looping animation: every 12s rebuild
  const loopAnim = `
    <animate attributeName="opacity" values="1;1;0;0;1" dur="${cycleDuration}s" repeatCount="indefinite" calcMode="discrete" />
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);
  inner += avatarGridSvg;

  // Name in pixel font - each square animates
  inner += namePixel.svg.replace(/<rect/g, '<rect class="name-square"');

  // Role
  inner += text(textX, textY + namePixel.width / 2 + 30, '', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '14',
    fill: theme.secondaryText,
    class: 'role-text anim',
  }) + tspan(role, { fill: theme.text });

  // Location
  inner += text(textX, textY + namePixel.width / 2 + 55, '', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '13',
    fill: theme.secondaryText,
    class: 'loc-text anim',
  }) + tspan('📍 ', {}) + tspan(location, { fill: theme.text });

  // Sample data badge
  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  // CSS animations
  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Generate a face-like avatar pattern for the 40x40 grid
 * Returns 2D array of shade indices (0-5, where 0 = empty/background)
 */
function generateAvatarPattern(gridSize, squares) {
  const pattern = Array(gridSize).fill().map(() => Array(gridSize).fill(0));
  const mid = gridSize / 2;

  // Simple geometric face pattern
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const dx = x - mid + 0.5;
      const dy = y - mid + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = mid * 0.9;

      if (dist > maxDist) continue; // Outside face circle

      // Face regions with different intensities
      // Forehead area (top)
      if (y < mid - 6) {
        if (dist < maxDist * 0.7) pattern[y][x] = 2;
        else pattern[y][x] = 1;
      }
      // Eyes area
      else if (y >= mid - 6 && y < mid + 2) {
        const leftEye = Math.sqrt((x - mid + 8) ** 2 + (y - mid + 3) ** 2);
        const rightEye = Math.sqrt((x - mid - 8) ** 2 + (y - mid + 3) ** 2);
        if (leftEye < 4 || rightEye < 4) {
          pattern[y][x] = 5; // Darkest for eyes
        } else if (dist < maxDist * 0.8) {
          pattern[y][x] = 3;
        }
      }
      // Nose area
      else if (y >= mid + 2 && y < mid + 8) {
        const noseDist = Math.sqrt((x - mid) ** 2 + (y - mid + 2) ** 2);
        if (noseDist < 5) pattern[y][x] = 4;
        else if (dist < maxDist * 0.7) pattern[y][x] = 3;
        else pattern[y][x] = 2;
      }
      // Mouth/chin area
      else {
        if (dist < maxDist * 0.6) pattern[y][x] = 3;
        else if (dist < maxDist * 0.85) pattern[y][x] = 2;
        else pattern[y][x] = 1;
      }
    }
  }

  return pattern;
}

/**
 * Card 2: About (1280x420)
 * git log --graph panel with commits
 */
export function buildAboutCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_FULL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  const about = config.about;
  const lineX = 80;
  const startY = 60;
  const rowHeight = 70;

  const cycleDuration = 13;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes lineGrow {
      0% { stroke-dashoffset: 1000; }
      100% { stroke-dashoffset: 0; }
    }
    @keyframes nodePop {
      0% { transform: scale(0); opacity: 0; }
      50% { transform: scale(1.3); }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes textFade {
      0% { opacity: 0; transform: translateX(-10px); }
      100% { opacity: 1; transform: translateX(0); }
    }
    .commit-node { transform-origin: center; animation: nodePop 0.4s ease-out forwards; opacity: 0; }
    .commit-hash { animation: textFade 0.4s ease-out forwards; opacity: 0; }
    .commit-date { animation: textFade 0.4s ease-out forwards; opacity: 0; }
    .commit-msg { animation: textFade 0.4s ease-out forwards; opacity: 0; }
    .graph-line { stroke-dasharray: 1000; animation: lineGrow ${about.length * 0.8}s ease-out forwards; }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Title
  inner += text(30, 35, '$ git log --oneline --graph --all', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '14',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // Vertical line (grows down)
  const lineLength = about.length * rowHeight - 10;
  inner += line(lineX, startY, lineX, startY + lineLength, {
    stroke: theme.text,
    'stroke-width': '2',
    'stroke-dasharray': '6,4',
    class: 'graph-line anim',
    'stroke-linecap': 'round',
  });

  // Commits
  about.forEach((item, i) => {
    const y = startY + i * rowHeight;
    const isHead = i === 0;
    const hash = simpleHash(item.message).substring(0, 7);
    const delay = i * 0.7;

    // Branch connector for non-head commits
    if (i > 0) {
      const prevY = startY + (i - 1) * rowHeight;
      const midY = (prevY + y) / 2;

      // Branch line
      inner += path(`M ${lineX} ${prevY} L ${lineX - 15} ${midY} L ${lineX} ${y}`, {
        fill: 'none',
        stroke: theme.text,
        'stroke-width': '2',
        'stroke-dasharray': '6,4',
        opacity: '0.6',
        class: 'anim',
        style: `animation: fadeInUp 0.5s ${delay}s ease-out forwards; opacity: 0;`,
      });
    }

    // Commit node
    inner += circle(lineX, y, 7, {
      fill: theme.text,
      stroke: theme.card,
      'stroke-width': '3',
      class: 'commit-node anim',
      style: `animation-delay: ${delay}s;`,
    });

    // Node number
    inner += text(lineX, y + 3, String(i + 1), {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '9',
      'font-weight': 'bold',
      fill: theme.card,
      'text-anchor': 'middle',
      class: 'anim',
      style: `animation-delay: ${delay + 0.1}s;`,
    });

    // Hash
    inner += text(lineX + 18, y + 4, hash, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '12',
      fill: theme.secondaryText,
      class: 'commit-hash anim',
      style: `animation-delay: ${delay + 0.2}s;`,
    });

    // Date
    inner += text(lineX + 100, y + 4, item.date, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11',
      fill: theme.secondaryText,
      class: 'commit-date anim',
      style: `animation-delay: ${delay + 0.2}s;`,
    });

    // HEAD marker
    if (isHead) {
      inner += text(lineX + 200, y + 4, '(HEAD -> main)', {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
        'font-weight': 'bold',
        fill: theme.text,
        class: 'commit-hash anim',
        style: `animation-delay: ${delay + 0.3}s;`,
      });
    }

    // Message
    inner += text(lineX + 18, y + 24, item.message, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '12',
      fill: theme.text,
      class: 'commit-msg anim',
      style: `animation-delay: ${delay + 0.3}s;`,
    });
  });

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Card 3: Stack (1280x420)
 * 8 tiles per row, logo + name, flip in
 */
export function buildStackCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_FULL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  const stack = config.stack;
  const tilesPerRow = 8;
  const tileW = 140;
  const tileH = 70;
  const gapX = 16;
  const gapY = 16;
  const startX = (W - (tilesPerRow * tileW + (tilesPerRow - 1) * gapX)) / 2;
  const startY = 80;

  const cycleDuration = 14;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes flipIn {
      0% { transform: rotateY(90deg) scale(0.8); opacity: 0; }
      60% { transform: rotateY(0) scale(1.05); }
      100% { transform: rotateY(0) scale(1); opacity: 1; }
    }
    .tile { transform-origin: center; animation: flipIn 0.5s ease-out forwards; opacity: 0; }
    .tile-logo { animation: fadeInUp 0.3s ease-out forwards; opacity: 0; }
    .tile-name { animation: fadeInUp 0.3s 0.15s ease-out forwards; opacity: 0; }
    @keyframes fadeInUp {
      0% { opacity: 0; transform: translateY(8px); }
      100% { opacity: 1; transform: translateY(0); }
    }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Title
  inner += text(30, 40, '$ ls -la ./stack/', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '14',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // Tiles
  stack.forEach((item, i) => {
    const row = Math.floor(i / tilesPerRow);
    const col = i % tilesPerRow;
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);
    const delay = (row * tilesPerRow + col) * 0.06;

    // Tile background
    inner += g([
      rect(x, y, tileW, tileH, {
        fill: theme.card,
        stroke: theme.border,
        'stroke-width': '1',
        rx: '6',
        class: 'tile anim',
        style: `animation-delay: ${delay}s;`,
      }),
      // Logo placeholder (simple geometric)
      g([
        getTechLogo(item, x + 16, y + tileH / 2, theme),
      ], { class: 'tile-logo anim', style: `animation-delay: ${delay + 0.1}s;` }),
      // Name
      text(x + 50, y + tileH / 2 + 5, item, {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '12',
        'font-weight': '500',
        fill: theme.text,
        class: 'tile-name anim',
        style: `animation-delay: ${delay + 0.15}s;`,
      }),
    ]);
  });

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Simple geometric logos for tech stack items
 */
function getTechLogo(name, x, y, theme) {
  const fill = theme.text;
  const size = 20;

  const logos = {
    'Python': g([
      path(`M ${x} ${y - 8} L ${x + 8} ${y + 8} L ${x - 8} ${y + 8} Z`, { fill }),
      path(`M ${x} ${y + 8} L ${x + 8} ${y - 8} L ${x - 8} ${y - 8} Z`, { fill }),
    ]),
    'PHP': g([
      rect(x - 8, y - 10, 16, 20, { fill, rx: 2 }),
      text(x, y + 4, 'PHP', { 'font-size': '9', 'font-weight': 'bold', fill: theme.card, 'text-anchor': 'middle' }),
    ]),
    'Java': g([
      circle(x, y, 10, { fill }),
      text(x, y + 4, '☕', { 'font-size': '12', 'text-anchor': 'middle' }),
    ]),
    'JavaScript': g([
      rect(x - 10, y - 10, 20, 20, { fill, rx: 3 }),
      text(x, y + 4, 'JS', { 'font-size': '10', 'font-weight': 'bold', fill: theme.card, 'text-anchor': 'middle' }),
    ]),
    'TypeScript': g([
      rect(x - 10, y - 10, 20, 20, { fill: '#3178C6', rx: 3 }),
      text(x, y + 4, 'TS', { 'font-size': '10', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'Laravel': g([
      path(`M ${x} ${y - 10} L ${x + 10} ${y + 10} L ${x - 10} ${y + 10} Z`, { fill: '#FF2D20' }),
      text(x, y + 4, 'L', { 'font-size': '12', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'FastAPI': g([
      rect(x - 10, y - 10, 20, 20, { fill: '#009688', rx: 3 }),
      text(x, y + 4, 'FA', { 'font-size': '9', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'LangChain': g([
      circle(x, y, 10, { fill: '#1C3C3C' }),
      text(x, y + 4, '⛓', { 'font-size': '12', 'text-anchor': 'middle' }),
    ]),
    'PostgreSQL': g([
      rect(x - 10, y - 10, 20, 20, { fill: '#4169E1', rx: 3 }),
      text(x, y + 4, 'PG', { 'font-size': '9', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'Redis': g([
      rect(x - 10, y - 10, 20, 20, { fill: '#DC382D', rx: 3 }),
      text(x, y + 4, 'R', { 'font-size': '12', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'Docker': g([
      path(`M ${x - 10} ${y - 5} L ${x + 10} ${y - 5} L ${x + 8} ${y + 8} L ${x - 8} ${y + 8} Z`, { fill: '#2496ED' }),
      path(`M ${x - 6} ${y - 5} L ${x - 6} ${y + 5} M ${x} ${y - 5} L ${x} ${y + 5} M ${x + 6} ${y - 5} L ${x + 6} ${y + 5}`, { fill: 'none', stroke: '#fff', 'stroke-width': '2' }),
    ]),
    'Linux': g([
      circle(x, y, 10, { fill: '#FCC624' }),
      text(x, y + 4, '🐧', { 'font-size': '12', 'text-anchor': 'middle' }),
    ]),
    'Git': g([
      rect(x - 10, y - 10, 20, 20, { fill: '#F05032', rx: 3 }),
      text(x, y + 4, 'Git', { 'font-size': '9', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'GitHub Actions': g([
      circle(x, y, 10, { fill: '#2088FF' }),
      text(x, y + 4, '⚡', { 'font-size': '12', 'text-anchor': 'middle' }),
    ]),
    'Tailwind CSS': g([
      rect(x - 10, y - 10, 20, 20, { fill: '#38B2AC', rx: 3 }),
      text(x, y + 4, 'TW', { 'font-size': '9', 'font-weight': 'bold', fill: '#fff', 'text-anchor': 'middle' }),
    ]),
    'Node.js': g([
      circle(x, y, 10, { fill: '#339933' }),
      text(x, y + 4, '🟢', { 'font-size': '12', 'text-anchor': 'middle' }),
    ]),
  };

  return logos[name] || g([
    rect(x - 8, y - 8, 16, 16, { fill, rx: 2 }),
    text(x, y + 4, name.substring(0, 2).toUpperCase(), { 'font-size': '8', 'font-weight': 'bold', fill: theme.card, 'text-anchor': 'middle' }),
  ]);
}

/**
 * Simple hash function for commit hashes
 */
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}