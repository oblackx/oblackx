/**
 * Card Builders Part 1: Header, About, Stack
 */

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

import {
  WIDTH_FULL, WIDTH_HALF, COLORS, esc, styleTag, defsTag, rect, circle, text, tspan,
  line, path as svgPath, g, animate, animateTransform, staggerBegin, squareGrid, pixelText,
  svgWrapper, cardBackground, sampleDataBadge, reducedMotionMedia,
} from './svg-helpers.mjs';

import * as simpleIcons from 'simple-icons';

// Cache for processed avatar data
let avatarCache = null;

/**
 * Process avatar image into 40x40 grid with 7 shade levels (0-6)
 * 0 = empty/background, 1-6 = increasing intensity
 * Uses auto-contrast / histogram normalization + linear contrast boost
 * Clean dark-background threshold so plain background becomes empty dark squares
 */
async function processAvatarToGrid(avatarPath, gridSize = 40, shadeLevels = 7) {
  if (avatarCache) return avatarCache;

  try {
    const image = sharp(avatarPath);
    const metadata = await image.metadata();

    // Center crop to square
    const size = Math.min(metadata.width, metadata.height);
    const left = Math.floor((metadata.width - size) / 2);
    const top = Math.floor((metadata.height - size) / 2);

    // Extract grayscale pixel data with auto-contrast:
    // 1. normalize() - histogram normalization to stretch contrast
    // 2. linear(1.3, -20) - contrast boost (1.3x gain, -20 bias to darken shadows)
    // 3. resize to gridSize x gridSize
    const { data, info } = await image
      .extract({ left, top, width: size, height: size })
      .normalize()           // Histogram normalization (auto-contrast)
      .linear(1.3, -20)      // Contrast boost: 1.3x gain, -20 bias
      .resize(gridSize, gridSize, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Quantize to shadeLevels (0 to shadeLevels-1)
    // 0 = background/empty (very light), 1-6 = increasing intensity (darker)
    const grid = [];
    const threshold = 255 / shadeLevels;

    for (let y = 0; y < gridSize; y++) {
      const row = [];
      for (let x = 0; x < gridSize; x++) {
        const idx = y * info.width + x;
        const pixelValue = data[idx];

        // Vignette: fade out at edges to create clean face silhouette (no red halo)
        const dx = (x - gridSize / 2 + 0.5) / (gridSize / 2);
        const dy = (y - gridSize / 2 + 0.5) / (gridSize / 2);
        const distFromCenter = Math.sqrt(dx * dx + dy * dy);

        let adjustedValue = pixelValue;
        if (distFromCenter > 0.45) {
          // Start vignette much earlier (0.45), fade aggressively over 0.4 radius
          // This eliminates the red halo by fading to white (shade 0 = card bg) before edge
          const fade = Math.max(0, 1 - (distFromCenter - 0.45) / 0.4);
          adjustedValue = pixelValue * fade + 255 * (1 - fade);
        }

        // Quantize: 0 = very light (background), shadeLevels-1 = very dark
        // Invert: darker pixels = higher shade
        const shade = Math.min(shadeLevels - 1, Math.floor((255 - adjustedValue) / threshold));
        row.push(shade);
      }
      grid.push(row);
    }

    avatarCache = grid;
    return grid;
  } catch (err) {
    console.warn('Failed to process avatar, using fallback pattern:', err.message);
    return generateFallbackAvatarPattern(gridSize, shadeLevels);
  }
}

/**
 * Fallback geometric face pattern if image processing fails
 */
function generateFallbackAvatarPattern(gridSize, shadeLevels) {
  const pattern = Array(gridSize).fill().map(() => Array(gridSize).fill(0));
  const mid = gridSize / 2;
  const maxShade = shadeLevels - 1;

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const dx = x - mid + 0.5;
      const dy = y - mid + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = mid * 0.88;

      if (dist > maxDist) continue;

      let shade = 1;
      if (y < mid - 5) {
        shade = dist < maxDist * 0.6 ? 3 : 2;
      } else if (y >= mid - 5 && y < mid + 3) {
        const leftEye = Math.sqrt((x - mid + 8) ** 2 + (y - mid + 2) ** 2);
        const rightEye = Math.sqrt((x - mid - 8) ** 2 + (y - mid + 2) ** 2);
        if (leftEye < 4 || rightEye < 4) shade = maxShade;
        else if (dist < maxDist * 0.75) shade = 4;
        else shade = 2;
      } else if (y >= mid + 3 && y < mid + 9) {
        const noseDist = Math.sqrt((x - mid) ** 2 + (y - mid + 1) ** 2);
        if (noseDist < 5) shade = maxShade - 1;
        else if (dist < maxDist * 0.65) shade = 4;
        else shade = 3;
      } else {
        shade = dist < maxDist * 0.55 ? 4 : (dist < maxDist * 0.8 ? 2 : 1);
      }
      pattern[y][x] = Math.min(shade, maxShade);
    }
  }
  return pattern;
}

/**
 * Get 7 shades of crimson/red for the theme (light and dark compatible)
 * Index 0 = lightest (background/empty), 6 = darkest (deepest shadow)
 * Light mode: 0=#F1E2DD (light bg) → 6=#9A0B10 (deep crimson)
 * Dark mode:  0=#140A0B (card bg)  → 6=#FF5A5E (bright crimson)
 * Note: shade 0 is not used for empty squares (uses theme.card directly)
 */
function getCrimsonShades(theme, isDark) {
  if (isDark) {
    return [
      '#140A0B',  // 0 - card background (unused for empty, uses theme.card directly)
      '#3A1A1D',  // 1 - dark crimson (visible on dark bg)
      '#5A1E22',  // 2 - medium-dark crimson
      '#8B2E2E',  // 3 - medium crimson
      '#C4423D',  // 4 - bright crimson
      '#E85D4A',  // 5 - lighter crimson
      '#FF5A5E',  // 6 - brightest highlight
    ];
  } else {
    return [
      '#F1E2DD',  // 0 - light background (empty squares, matches theme.squares[0])
      '#F7E8E3',  // 1 - very light
      '#F7C6BF',  // 2 - light
      '#F08A80',  // 3 - medium
      '#E1141A',  // 4 - medium-dark (crimson)
      '#C40E14',  // 5 - darker crimson
      '#9A0B10',  // 6 - deepest crimson
    ];
  }
}

/**
 * Card 1: Header (1280x420)
 * Left: gemini-1 image prominently displayed ~300x300px at (40, 40)
 * Right: OBLACKX 5x7 pixel font aligned with image top, role + location below
 * Subtle crimson grid overlay on image for style
 */
export async function buildHeaderCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_FULL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  // Image: ~300x300px at (40, 40)
  const imgSize = 300;
  const imgX = 40;
  const imgY = 40;

  // Right side text area - aligned with image top
  const textX = imgX + imgSize + 40;
  const textY = imgY + 10;

  // Asset URL for gemini-1
  const username = config.github.username;
  const branch = config.github.defaultBranch;
  const gemini1Url = `https://raw.githubusercontent.com/${username}/${username}/${branch}/profile/assets/gemini-1.jpeg`;

  // Also generate crimson grid overlay (24x24) for style
  const gridSize = 24;
  const cellSize = imgSize / gridSize; // 12.5px
  const avatarPath = path.resolve(config.profile.avatar);
  const avatarSquares = await processAvatarToGrid(avatarPath, gridSize, 7);
  const crimsonShades = getCrimsonShades(theme, isDark);

  const cycleDuration = 12;
  const name = config.profile.name;

  // Generate pixel text for name
  const namePixel = pixelText({
    text: name,
    x: textX,
    y: textY,
    squareSize: 8,
    gap: 1.5,
    fill: theme.text,
    animateIn: true,
  });

  const role = config.profile.role;
  const location = config.profile.location;
  const namePixelHeight = 7 * (8 + 1.5);

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes sweep {
      0% { opacity: 0; transform: translateX(-20px); }
      50% { opacity: 1; transform: translateX(0); }
      100% { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeInUp {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes imgFadeIn {
      0% { opacity: 0; transform: scale(1.05); }
      100% { opacity: 1; transform: scale(1); }
    }
    .name-square { transform-origin: center; animation: sweep 0.5s ease-out forwards; opacity: 0; }
    .role-text { animation: fadeInUp 0.6s 1.2s ease-out forwards; opacity: 0; }
    .loc-text { animation: fadeInUp 0.6s 1.5s ease-out forwards; opacity: 0; }
    .avatar-cell { transform-origin: center; animation: fadeInUp 0.3s ease-out forwards; opacity: 0; }
    .hero-img { animation: imgFadeIn 0.8s ease-out forwards; opacity: 0; }
  `;

  // Build subtle crimson grid overlay SVG
  let avatarGridSvg = '';
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const shade = avatarSquares[row][col];
      const x = imgX + col * cellSize;
      const y = imgY + row * cellSize;
      const delay = staggerBegin(row * gridSize + col, gridSize * gridSize, 0.1, 0.006);

      if (shade > 0) {
        const color = crimsonShades[Math.min(shade, crimsonShades.length - 1)];
        // Semi-transparent overlay
        avatarGridSvg += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${color}" fill-opacity="0.35" rx="0.5" class="avatar-cell" style="animation-delay: ${delay};" />`;
      }
    }
  }

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Hero image - prominently displayed
  inner += `<image href="${gemini1Url}" x="${imgX}" y="${imgY}" width="${imgSize}" height="${imgSize}" preserveAspectRatio="xMidYMid slice" class="hero-img" style="animation-delay: 0.2s;" />`;

  // Subtle crimson grid overlay
  inner += avatarGridSvg;

  // Name in pixel font - each square animates
  inner += namePixel.svg.replace(/<rect/g, '<rect class="name-square"');

  // Role - aligned under name (namePixelHeight = 66.5px, add ~24px gap)
  const roleY = textY + namePixelHeight + 24;
  const roleAttrs = {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '22',
    'font-weight': '500',
    fill: theme.secondaryText,
    class: 'role-text anim',
  };
  const roleAttrStr = Object.entries(roleAttrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  inner += `<text x="${textX}" y="${roleY}" ${roleAttrStr}>${tspan(role, { fill: theme.text })}</text>`;

  // Location with terminal marker (~18px below role)
  const locY = roleY + 40;
  const locAttrs = {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '18',
    fill: theme.secondaryText,
    class: 'loc-text anim',
  };
  const locAttrStr = Object.entries(locAttrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  inner += `<text x="${textX}" y="${locY}" ${locAttrStr}>${tspan('■ ', { fill: theme.text })}${tspan(location, { fill: theme.text })}</text>`;

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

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
 * Terminal card with header bar: ■ about + git log --graph
 * Single-line commits: connected vertical crimson line, hollow square HEAD node,
 * solid crimson dots for older commits, short hash, (HEAD -> main) tag, commit message
 * Right-aligned: commit date
 * Top-right: gemini-2 as subtle decorative accent
 */
export function buildAboutCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_FULL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  // Asset URLs (raw.githubusercontent.com) for Gemini images
  const username = config.github.username;
  const branch = config.github.defaultBranch;
  const assetBase = `https://raw.githubusercontent.com/${username}/${username}/${branch}/profile/assets`;
  const gemini2Url = `${assetBase}/gemini-2.jpeg`;

  const about = config.about;
  const lineX = 80;
  const startY = 70;
  const rowHeight = 75; // Single-line commits, tighter spacing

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
    @keyframes fadeInUp {
      0% { opacity: 0; transform: translateY(8px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .commit-node { transform-origin: center; animation: nodePop 0.4s ease-out forwards; opacity: 0; }
    .commit-hash { animation: textFade 0.4s ease-out forwards; opacity: 0; }
    .commit-date { animation: textFade 0.4s ease-out forwards; opacity: 0; }
    .commit-msg { animation: textFade 0.4s ease-out forwards; opacity: 0; }
    .graph-line { stroke-dasharray: 1000; animation: lineGrow ${about.length * 0.8}s ease-out forwards; }
    .header-bar { animation: fadeInUp 0.3s ease-out forwards; opacity: 0; }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Terminal header bar: ■ about + git log --graph
  inner += g([
    // "■ about" bold
    text(30, 35, '■ about', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '18',
      'font-weight': 'bold',
      fill: theme.text,
      class: 'header-bar anim',
    }),
    // "git log --graph" muted
    text(120, 35, 'git log --graph', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '18',
      fill: theme.secondaryText,
      class: 'header-bar anim',
      style: 'animation-delay: 0.1s;',
    }),
  ]);

  // Continuous vertical crimson branch line connecting all commits
  const lineLength = about.length * rowHeight - 10;
  inner += line(lineX, startY, lineX, startY + lineLength, {
    stroke: theme.squares[3], // Crimson #E1141A (same index in both themes)
    'stroke-width': '3',
    'stroke-linecap': 'round',
    class: 'graph-line anim',
  });

  // Commits - each on single horizontal line
  about.forEach((item, i) => {
    const y = startY + i * rowHeight + 12; // Center vertically in row
    const isHead = i === 0;
    const hash = simpleHash(item.message).substring(0, 7);
    const delay = i * 0.5;

    // Commit node
    if (isHead) {
      // HEAD: hollow square node
      inner += rect(lineX - 7, y - 7, 14, 14, {
        fill: 'none',
        stroke: theme.text,
        'stroke-width': '2.5',
        rx: '2',
        class: 'commit-node anim',
        style: `animation-delay: ${delay}s;`,
      });
    } else {
      // Older commits: solid crimson dot
      inner += circle(lineX, y, 5, {
        fill: theme.text,
        class: 'commit-node anim',
        style: `animation-delay: ${delay}s;`,
      });
    }

    // Short hash - left of node
    inner += text(lineX + 20, y + 5, hash, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '16',
      fill: theme.secondaryText,
      class: 'commit-hash anim',
      style: `animation-delay: ${delay + 0.1}s;`,
    });

    // HEAD tag for first commit
    if (isHead) {
      inner += text(lineX + 100, y + 5, '(HEAD -> main)', {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '15',
        'font-weight': 'bold',
        fill: theme.text,
        class: 'commit-hash anim',
        style: `animation-delay: ${delay + 0.15}s;`,
      });
    }

    // Commit message - primary text
    inner += text(lineX + (isHead ? 260 : 100), y + 5, item.message, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '19',
      fill: theme.text,
      class: 'commit-msg anim',
      style: `animation-delay: ${delay + 0.2}s;`,
    });

    // Date - right-aligned
    inner += text(W - 30, y + 5, item.date, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '15',
      fill: theme.secondaryText,
      'text-anchor': 'end',
      class: 'commit-date anim',
      style: `animation-delay: ${delay + 0.2}s;`,
    });
  });

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  // Add gemini-2 prominently in top-right area
  // Larger image ~200x200px with moderate opacity
  inner += `<image href="${gemini2Url}" x="${W - 240}" y="20" width="200" height="200" opacity="0.4" preserveAspectRatio="xMidYMid slice" />`;

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Card 3: Stack (1280x420)
 * Terminal card with header bar: ■ stack + ls ~/stack | wc -l 16
 * 8 square tiles per row (2 rows = 16), ~135x135px each
 * Large centered icon on top (44x44px), tech name centered underneath (14px)
 * Bottom-right: gemini-3 as subtle decorative accent
 */
export function buildStackCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_FULL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  const username = config.github.username;
  const branch = config.github.defaultBranch;
  const assetBase = `https://raw.githubusercontent.com/${username}/${username}/${branch}/profile/assets`;
  const gemini3Url = `${assetBase}/gemini-3.jpeg`;

  const stack = config.stack;
  const tilesPerRow = 8;
  const tileSize = 135; // Square tiles
  const gapX = 16;
  const gapY = 20;
  const startX = (W - (tilesPerRow * tileSize + (tilesPerRow - 1) * gapX)) / 2;
  const startY = 90;

  const cycleDuration = 14;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes popIn {
      0% { transform: scale(0.8); opacity: 0; }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes fadeInUp {
      0% { opacity: 0; transform: translateY(8px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .tile { transform-origin: center; animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
    .tile-icon { animation: fadeInUp 0.3s 0.1s ease-out forwards; opacity: 0; }
    .tile-name { animation: fadeInUp 0.3s 0.2s ease-out forwards; opacity: 0; }
    .header-bar { animation: fadeInUp 0.3s ease-out forwards; opacity: 0; }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Terminal header bar: ■ stack + ls ~/stack | wc -l 16
  inner += g([
    text(30, 40, '■ stack', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '18',
      'font-weight': 'bold',
      fill: theme.text,
      class: 'header-bar anim',
    }),
    text(110, 40, 'ls ~/stack | wc -l 16', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '18',
      fill: theme.secondaryText,
      class: 'header-bar anim',
      style: 'animation-delay: 0.1s;',
    }),
  ]);

  // Square tiles: 8 per row, 2 rows = 16 cards
  stack.forEach((item, i) => {
    const row = Math.floor(i / tilesPerRow);
    const col = i % tilesPerRow;
    const x = startX + col * (tileSize + gapX);
    const y = startY + row * (tileSize + gapY);
    const delay = (row * tilesPerRow + col) * 0.06;

    const iconSize = 44;
    const iconX = x + tileSize / 2;
    const iconY = y + tileSize / 2 - 18; // Centered with room for label below
    const nameY = y + tileSize - 28; // Near bottom

    inner += g([
      // Tile background - square with rounded corners
      rect(x, y, tileSize, tileSize, {
        fill: theme.card,
        stroke: theme.border,
        'stroke-width': '1',
        rx: '8',
        class: 'tile anim',
        style: `animation-delay: ${delay}s;`,
      }),
      // Large centered icon on top
      g([
        getTechLogo(item, iconX, iconY, theme, iconSize),
      ], { class: 'tile-icon anim', style: `animation-delay: ${delay + 0.1}s;` }),
      // Tech name centered underneath (14px, full text)
      text(x + tileSize / 2, nameY, item, {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '14',
        'font-weight': '500',
        fill: theme.text,
        'text-anchor': 'middle',
        class: 'tile-name anim',
        style: `animation-delay: ${delay + 0.15}s;`,
      }),
    ]);
  });

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  // Add gemini-3 prominently in bottom-right area
  // Larger image ~220x220px with moderate opacity
  inner += `<image href="${gemini3Url}" x="${W - 250}" y="${H - 250}" width="220" height="220" opacity="0.35" preserveAspectRatio="xMidYMid slice" />`;

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Get real brand SVG path from simple-icons for tech stack items
 * @param {string} name - Tech name
 * @param {number} x - Center X
 * @param {number} y - Center Y
 * @param {object} theme - Theme colors
 * @param {number} [size=44] - Logo size (44px for Stack card)
 */
function getTechLogo(name, x, y, theme, size = 44) {
  // Map config stack names to simple-icons slugs
  const iconMap = {
    'Python': 'python',
    'PHP': 'php',
    'Java': null, // No Java icon in simple-icons, use custom coffee cup
    'JavaScript': 'javascript',
    'TypeScript': 'typescript',
    'Laravel': 'laravel',
    'FastAPI': 'fastapi',
    'LangChain': 'langchain',
    'PostgreSQL': 'postgresql',
    'Redis': 'redis',
    'Docker': 'docker',
    'Linux': 'linux',
    'Git': 'git',
    'GitHub Actions': 'githubactions',
    'Tailwind CSS': 'tailwindcss',
    'Node.js': 'nodedotjs',
  };

  // Custom icons for brands not in simple-icons
  const customIcons = {
    'Java': {
      path: `M14.2 2.5c-2.6 0-5.1 1.3-6.6 3.4-1.5 2.1-2 4.8-1.7 7.6.3 2.8 1.8 5.3 4.3 6.6 2.1 1.1 4.6.8 6.5-.9 1.5-1.4 2.2-3.4 2-5.6-.2-2.1-1.1-4.1-2.9-5.6-1.8-1.5-4-2.4-6.3-2.4zm0 1.2c1.9 0 3.6.7 5 1.9 1.4 1.2 2.1 3 2 4.7-.1 1.7-.8 3.3-2.1 4.5-1.3 1.2-3 1.7-4.9 1.3-1.9 0-3.6-.5-4.9-1.3-1.3-1.2-2-2.8-2.1-4.5 1.4-1.2 3.1-1.9 5-1.9zm-2.5 5.2c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2z`,
      color: '#ED8B00', // Java orange
    },
  };

  if (customIcons[name]) {
    const custom = customIcons[name];
    const scale = size / 24;
    const tx = x - 12 * scale;
    const ty = y - 12 * scale;
    return g([
      svgPath(custom.path, {
        fill: custom.color,
        transform: `translate(${tx}, ${ty}) scale(${scale})`,
      }),
    ], { transform: `translate(0, 0)` });
  }

  const slug = iconMap[name];
  if (!slug || !simpleIcons[`si${slug.charAt(0).toUpperCase() + slug.slice(1)}`]) {
    // Fallback: simple text badge
    const s = size;
    const hs = s / 2;
    return g([
      rect(x - hs, y - hs, s, s, { fill: theme.border, rx: Math.max(3, s * 0.12) }),
      text(x, y + 5, name.substring(0, 2).toUpperCase(), {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': Math.max(8, Math.round(s * 0.35)),
        'font-weight': 'bold',
        fill: theme.text,
        'text-anchor': 'middle',
      }),
    ]);
  }

  // Get the simple-icons object (e.g., siPython, siNodedotjs)
  const iconKey = `si${slug.charAt(0).toUpperCase() + slug.slice(1)}`;
  const icon = simpleIcons[iconKey];

  // Get the SVG path and official hex color
  const pathData = icon.path;
  const brandColor = '#' + icon.hex;

  // Scale the path from 24x24 viewBox to target size
  // simple-icons uses viewBox="0 0 24 24"
  const scale = size / 24;
  const offset = (size - 24 * scale) / 2; // Center in target size

  // Transform path: translate to center (x, y) and scale
  const tx = x - 12 * scale; // 12 is half of 24
  const ty = y - 12 * scale;

  return g([
    svgPath(pathData, {
      fill: brandColor,
      transform: `translate(${tx}, ${ty}) scale(${scale})`,
    }),
  ], { transform: `translate(0, 0)` });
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