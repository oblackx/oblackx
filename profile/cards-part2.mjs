/**
 * Card Builders Part 2: Stats, Languages, Streak, Projects, Links, Footer
 */

import {
  WIDTH_HALF, WIDTH_FULL, COLORS, esc, styleTag, rect, circle, text, tspan, line, path as svgPath, g, animate,
  staggerBegin, squareGrid, svgWrapper, cardBackground, sampleDataBadge, reducedMotionMedia,
} from './svg-helpers.mjs';

// Import simple-icons for real brand SVG paths
import * as simpleIcons from 'simple-icons';

// Local alias for WIDTH_FULL
const WIDTH_FULL_LOCAL = WIDTH_FULL;

/**
 * Card 4: Stats (630x350) - half width
 * Towers of stacked blocks for commits, PRs, issues, stars, repos
 * Fixed: proper top padding (y >= 80) for bar towers and value labels to avoid title overlap
 */
export function buildStatsCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_HALF;
  const H = 350;
  const isSample = githubData.sampleData === true;

  const stats = [
    { key: 'commits', label: 'Commits', icon: '📝', value: githubData.commits || 1247 },
    { key: 'prs', label: 'Pull Requests', icon: '🔀', value: githubData.prs || 89 },
    { key: 'issues', label: 'Issues', icon: '🐛', value: githubData.issues || 34 },
    { key: 'stars', label: 'Stars', icon: '⭐', value: githubData.stars || 156 },
    { key: 'repos', label: 'Repositories', icon: '📦', value: githubData.repos || 23 },
  ];

  const maxVal = Math.max(...stats.map(s => s.value));
  const colWidth = 100;
  const gapX = 20;
  const startX = (W - (stats.length * colWidth + (stats.length - 1) * gapX)) / 2;
  const baseY = H - 50;
  const maxHeight = 220; // Towers max height
  const blockH = 12;
  const blockGap = 2;
  const minTowerTopY = 96; // Minimum Y for tower tops, so value labels at y >= 80 (below title at y=38)

  const cycleDuration = 11;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes dropIn {
      0% { transform: translateY(-100px); opacity: 0; }
      60% { transform: translateY(5px); }
      100% { transform: translateY(0); opacity: 1; }
    }
    @keyframes countUp {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .stat-block { transform-origin: bottom; animation: dropIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
    .stat-value { animation: countUp 0.3s ease-out forwards; opacity: 0; }
    .stat-label { animation: countUp 0.3s 0.2s ease-out forwards; opacity: 0; }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Title
  inner += text(30, 38, '$ gh api user --jq stats', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '22',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // Stats columns
  stats.forEach((stat, i) => {
    const x = startX + i * (colWidth + gapX);

    // Calculate tower height based on value, but cap so top stays at minTowerTopY
    const maxBlocks = Math.floor((baseY - minTowerTopY) / (blockH + blockGap));
    const numBlocks = Math.max(1, Math.min(maxBlocks, Math.ceil(Math.log10(stat.value + 1) / Math.log10(maxVal + 1) * maxBlocks)));
    const actualBlocks = Math.min(numBlocks, maxBlocks);

    const towerTopY = baseY - actualBlocks * (blockH + blockGap);

    // Build tower blocks
    for (let b = 0; b < actualBlocks; b++) {
      const by = baseY - b * (blockH + blockGap);
      const shadeIndex = Math.min(4, Math.floor(b / actualBlocks * 5));
      const delay = i * 0.15 + b * 0.04;

      inner += rect(x, by, colWidth, blockH, {
        fill: theme.squares[shadeIndex],
        rx: '2',
        class: 'stat-block anim',
        style: `animation-delay: ${delay}s;`,
      });
    }

    // Value on top - positioned at tower top with padding
    inner += text(x + colWidth / 2, towerTopY - 16, stat.value.toLocaleString(), {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '22',
      'font-weight': 'bold',
      fill: theme.text,
      'text-anchor': 'middle',
      class: 'stat-value anim',
      style: `animation-delay: ${i * 0.15 + actualBlocks * 0.04 + 0.1}s;`,
    });

    // Icon + label
    inner += text(x + colWidth / 2, baseY + 35, '', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '17',
      fill: theme.secondaryText,
      'text-anchor': 'middle',
      class: 'stat-label anim',
      style: `animation-delay: ${i * 0.15 + 0.3}s;`,
    }) + tspan(stat.icon + ' ', {}) + tspan(stat.label, { fill: theme.text });
  });

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Card 5: Languages (630x350) - half width
 * 10x10 grid = 100 squares (1% each), fills in
 */
export function buildLanguagesCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const W = WIDTH_HALF;
  const H = 350;
  const isSample = githubData.sampleData === true;

  const languages = githubData.languages || [
    { name: 'Python', percentage: 38.5 },
    { name: 'Java', percentage: 24.2 },
    { name: 'PHP', percentage: 18.7 },
    { name: 'JavaScript', percentage: 12.3 },
    { name: 'TypeScript', percentage: 4.8 },
    { name: 'SQL', percentage: 1.5 },
  ];

  const gridSize = 10;
  const cellSize = 28;
  const cellGap = 4;
  const gridW = gridSize * cellSize + (gridSize - 1) * cellGap;
  const gridX = (W - gridW) / 2;
  const gridY = 75; // INCREASED from 70

  // Assign squares to languages
  const totalSquares = 100;
  const langSquares = [];
  let remaining = totalSquares;

  languages.forEach((lang, i) => {
    const squares = i === languages.length - 1 ? remaining : Math.round(lang.percentage);
    remaining -= squares;
    langSquares.push({ ...lang, squares });
  });

  const cycleDuration = 12;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes popIn {
      0% { transform: scale(0); opacity: 0; }
      50% { transform: scale(1.2); }
      100% { transform: scale(1); opacity: 1; }
    }
    .lang-cell { transform-origin: center; animation: popIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
    .legend-item { animation: fadeIn 0.3s ease-out forwards; opacity: 0; }
    @keyframes fadeIn { to { opacity: 1; } }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Title - INCREASED to 22px
  inner += text(30, 38, '$ gh api user --jq languages', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '22',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // 10x10 grid
  let squareIdx = 0;
  langSquares.forEach((lang, li) => {
    const color = getLangColor(lang.name, theme);

    for (let s = 0; s < lang.squares; s++) {
      if (squareIdx >= totalSquares) break;

      const row = Math.floor(squareIdx / gridSize);
      const col = squareIdx % gridSize;
      const x = gridX + col * (cellSize + cellGap);
      const y = gridY + row * (cellSize + cellGap);
      const delay = squareIdx * 0.02;

      inner += rect(x, y, cellSize, cellSize, {
        fill: color,
        rx: '3',
        class: 'lang-cell anim',
        style: `animation-delay: ${delay}s;`,
      });

      squareIdx++;
    }
  });

  // Fill remaining with empty
  for (; squareIdx < totalSquares; squareIdx++) {
    const row = Math.floor(squareIdx / gridSize);
    const col = squareIdx % gridSize;
    const x = gridX + col * (cellSize + cellGap);
    const y = gridY + row * (cellSize + cellGap);

    inner += rect(x, y, cellSize, cellSize, {
      fill: theme.card,
      stroke: theme.border,
      'stroke-width': '1',
      rx: '3',
    });
  }

  // Legend - INCREASED to 19px
  const legendY = gridY + gridSize * (cellSize + cellGap) + 25;
  langSquares.forEach((lang, i) => {
    const color = getLangColor(lang.name, theme);
    const lx = 30 + (i % 3) * 190;
    const ly = legendY + Math.floor(i / 3) * 32; // More vertical spacing
    const delay = 0.8 + i * 0.1;

    inner += g([
      rect(lx, ly - 12, 16, 16, { fill: color, rx: '3' }),
      text(lx + 24, ly + 4, '', {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '19',
        fill: theme.text,
        class: 'legend-item anim',
        style: `animation-delay: ${delay}s;`,
      }) + tspan(lang.name, {}) + tspan(` ${lang.percentage}%`, { fill: theme.secondaryText }),
    ]);
  });

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Card 6: Streak (1280x420) - full width
 * Full year contribution graph + streak highlights
 */
export function buildStreakCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const W = WIDTH_FULL_LOCAL;
  const H = 420;
  const isSample = githubData.sampleData === true;

  const totalContrib = githubData.totalContributions || 342;
  const currentStreak = githubData.currentStreak || 27;
  const longestStreak = githubData.longestStreak || 63;

  // Generate year grid (53 weeks x 7 days)
  const weeks = 53;
  const days = 7;
  const cellSize = 10;
  const cellGap = 2;
  const gridW = weeks * cellSize + (weeks - 1) * cellGap;
  const gridX = (W - gridW) / 2;
  const gridY = 80; // Moved down ~25px from 55 to avoid header overlap

  // Use fetched weeks or generate sample
  const weekData = githubData.weeks && githubData.weeks.length > 0
    ? githubData.weeks
    : generateSampleYear();

  const cycleDuration = 13;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes cellPop {
      0% { transform: scale(0); opacity: 0; }
      50% { transform: scale(1.3); }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes streakHighlight {
      0% { opacity: 0.5; }
      50% { opacity: 1; stroke-width: 3; }
      100% { opacity: 0.5; stroke-width: 1; }
    }
    .year-cell { transform-origin: center; animation: cellPop 0.2s ease-out forwards; opacity: 0; }
    .streak-cell { animation: streakHighlight 1.5s ease-in-out infinite; }
    .stat-box { animation: fadeInUp 0.4s ease-out forwards; opacity: 0; }
    @keyframes fadeInUp { 0% { opacity: 0; transform: translateY(10px); } 100% { opacity: 1; transform: translateY(0); } }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Title - INCREASED to 18px
  inner += text(30, 38, '$ git log --since="1 year ago" --format="%ad" --date=short', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '18',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // Month labels - INCREASED to 13px
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  months.forEach((m, mi) => {
    const weekApprox = mi * 4.33;
    const mx = gridX + weekApprox * (cellSize + cellGap);
    inner += text(mx, gridY - 10, m, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '13',
      fill: theme.secondaryText,
      'text-anchor': 'middle',
    });
  });

  // Day labels (Mon, Wed, Fri) - INCREASED to 11px
  const dayLabels = ['Mon', 'Wed', 'Fri'];
  dayLabels.forEach((d, di) => {
    const dy = gridY + (di * 2 + 1) * (cellSize + cellGap) + cellSize / 2 + 2;
    inner += text(gridX - 12, dy, d, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11',
      fill: theme.secondaryText,
      'text-anchor': 'end',
    });
  });

  // Contribution cells
  let cellIdx = 0;
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < days; d++) {
      const x = gridX + w * (cellSize + cellGap);
      const y = gridY + d * (cellSize + cellGap);
      const delay = cellIdx * 0.008;

      let count = 0;
      if (weekData[w] && weekData[w][d] !== undefined) {
        count = weekData[w][d];
      }

      const shade = getContributionShade(count, theme);
      const isStreak = false; // Would need streak detection logic

      inner += rect(x, y, cellSize, cellSize, {
        fill: shade,
        rx: '1.5',
        class: 'year-cell anim' + (isStreak ? ' streak-cell' : ''),
        style: `animation-delay: ${delay}s;`,
      });

      cellIdx++;
    }
  }

  // Streak stats panel
  const panelY = gridY + days * (cellSize + cellGap) + 40;
  const panelW = 460;
  const panelX = (W - panelW) / 2;

  // Helper to create text with tspan inside
  const statText = (x, y, label, value, delay, anchor = 'start') => {
    const attrs = {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '17',
      fill: theme.secondaryText,
      class: 'stat-box anim',
      style: `animation-delay: ${delay}s;`,
      'text-anchor': anchor,
    };
    // Build text with tspan inside
    const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
    return `<text x="${x}" y="${y}" ${a}>${esc(label)}<tspan fill="${esc(theme.text)}" font-weight="bold" font-size="34">${esc(value)}</tspan></text>`;
  };

  inner += g([
    rect(panelX, panelY, panelW, 95, {
      fill: theme.card,
      stroke: theme.border,
      'stroke-width': '1',
      rx: '8',
    }),
    // Total Contributions (top, centered in full card width)
    statText(W / 2, panelY + 32, '▓ Total Contributions', ` ${totalContrib.toLocaleString()}`, 0.5, 'middle'),
    // Current Streak (bottom left) - positioned at ~20% of card width
    statText(260, panelY + 68, '▓ Current Streak', ` ${currentStreak} days`, 0.6, 'start'),
    // Longest Streak (bottom right) - positioned at ~80% of card width
    statText(1020, panelY + 68, '▓ Longest Streak', ` ${longestStreak} days`, 0.7, 'end'),
  ]);

  // Intensity legend - INCREASED to 12px
  inner += g([
    text(W - 190, panelY + 18, 'Less', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '12',
      fill: theme.secondaryText,
    }),
    text(W - 30, panelY + 18, 'More', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '12',
      fill: theme.secondaryText,
      'text-anchor': 'end',
    }),
    ...theme.squares.map((color, i) =>
      rect(W - 170 + i * 30, panelY + 25, 24, 14, { fill: color, rx: '2' })
    ),
  ]);

  if (isSample) {
    inner += sampleDataBadge(W, theme);
  }

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Card 7: Projects heading + 4 project cards (half width each)
 */
export function buildProjectsCards(config, themeName) {
  const theme = COLORS[themeName];
  const isDark = themeName === 'dark';
  const W = WIDTH_HALF;
  const H = 310; // INCREASED from 280 for more room
  const projects = config.projects;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes slideUp {
      0% { transform: translateY(20px); opacity: 0; }
      100% { transform: translateY(0); opacity: 1; }
    }
    .project-card { animation: slideUp 0.5s ease-out forwards; opacity: 0; }
    .project-name { animation: slideUp 0.4s 0.1s ease-out forwards; opacity: 0; }
    .project-desc { animation: slideUp 0.4s 0.2s ease-out forwards; opacity: 0; }
    .project-tags { animation: slideUp 0.4s 0.3s ease-out forwards; opacity: 0; }
  `;

  return projects.map((proj, i) => {
    const delay = i * 0.1;
    const langColor = getLangColor(proj.language, theme);

    let inner = '';
    inner += cardBackground(W, H, theme);

    // Repo name - INCREASED to 26px
    inner += text(25, 45, proj.name, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '26',
      'font-weight': 'bold',
      fill: theme.text,
      class: 'project-name anim',
      style: `animation-delay: ${delay}s;`,
    });

    // Language dot - slightly larger
    inner += circle(W - 35, 38, 8, {
      fill: langColor,
      class: 'project-name anim',
      style: `animation-delay: ${delay}s;`,
    });

    // Description - INCREASED to 18px with wrapping via tspan
    const descLines = wrapText(proj.description, 48); // ~48 chars per line
    descLines.forEach((line, lineIdx) => {
      inner += text(25, 85 + lineIdx * 26, line, { // 26px line height
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '18',
        fill: theme.secondaryText,
        class: 'project-desc anim',
        style: `animation-delay: ${delay + 0.1 + lineIdx * 0.05}s;`,
      });
    });

    // Tags - INCREASED to 15px with dynamic-width pills
    const tagsY = 85 + descLines.length * 26 + 20;
    proj.tags.forEach((tag, ti) => {
      const tx = 25 + ti * 130; // More spacing between pills
      // Dynamic width: measure text more accurately (15px font, ~8.4px per char + padding)
      const charWidth = 8.4;
      const paddingX = 24; // 12px each side
      const tagWidth = Math.ceil(tag.length * charWidth) + paddingX;
      inner += g([
        rect(tx, tagsY - 18, tagWidth, 30, {
          fill: theme.card,
          stroke: theme.border,
          'stroke-width': '1',
          rx: '15',
        }),
        text(tx + 12, tagsY + 5, tag, {
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '15',
          fill: theme.secondaryText,
        }),
      ], { class: 'project-tags anim', style: `animation-delay: ${delay + 0.2 + ti * 0.05}s;` });
    });

    // Link indicator - INCREASED to 14px
    inner += text(25, H - 20, '▶ View on GitHub', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '14',
      fill: theme.secondaryText,
      opacity: '0.7',
      class: 'project-tags anim',
      style: `animation-delay: ${delay + 0.4}s;`,
    });

    inner += styleTag(css + reducedMotionMedia());

    return svgWrapper(W, H, inner);
  });
}

/**
 * Simple text wrapping for project descriptions
 */
function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length > maxChars) {
      if (currentLine) lines.push(currentLine.trim());
      currentLine = word;
    } else {
      currentLine = (currentLine + ' ' + word).trim();
    }
  }
  if (currentLine) lines.push(currentLine.trim());
  return lines.length > 0 ? lines : [text];
}

/**
 * Card 8: Links (3 small buttons) - 3 equal-width buttons at ~32% each
 * Text centered for better scaling on GitHub profile (prevents clipping)
 */
export function buildLinksCards(config, themeName) {
  const theme = COLORS[themeName];
  const W = 300; // Slightly wider for longer labels like "LinkedIn"
  const H = 80;
  const links = config.links;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes scaleIn {
      0% { transform: scale(0.8); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }
    .link-btn { animation: scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; opacity: 0; }
  `;

  return links.map((link, i) => {
    const delay = i * 0.08;
    const iconSvg = getLinkIcon(link.icon, theme);

    // Icon size 20x20, centered vertically at H/2 = 40
    // Place icon at x=35, text centered at W/2 for better scaling
    const iconX = 35;
    const iconY = H / 2; // 40 - vertical center
    const textX = W / 2; // Centered text
    const textY = H / 2 + 5; // Slightly below center for optical centering

    let inner = '';
    inner += g([
      rect(0, 0, W, H, {
        fill: theme.card,
        stroke: theme.border,
        'stroke-width': '1',
        rx: '8',
        class: 'link-btn anim',
        style: `animation-delay: ${delay}s;`,
      }),
      // Icon - centered vertically, positioned at iconX
      g([iconSvg], { transform: `translate(${iconX}, ${iconY})` }),
      // Label text - centered with text-anchor middle
      text(textX, textY, link.label, {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '20',
        'font-weight': '500',
        fill: theme.text,
        'text-anchor': 'middle',
      }),
    ]);

    inner += styleTag(css + reducedMotionMedia());

    return svgWrapper(W, H, inner);
  });
}

/**
 * Card 9: Footer (1280x120)
 * "git push origin main" with progress bar
 */
export function buildFooterCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const W = WIDTH_FULL_LOCAL;
  const H = 120;

  const cycleDuration = 10;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes barFill {
      0% { width: 0; }
      70% { width: 100%; }
      100% { width: 100%; }
    }
    @keyframes textFade {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    .bar-fill { animation: barFill 3s ease-out forwards; }
    .footer-text { animation: textFade 0.5s 3.2s ease-out forwards; opacity: 0; }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  // Command - INCREASED to 22px
  inner += text(40, 38, '$ git push origin main', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '22',
    fill: theme.text,
    class: 'footer-text anim',
  });

  // Progress bar
  const barX = 40;
  const barY = 58;
  const barW = W - 80;
  const barH = 14; // INCREASED from 12

  inner += g([
    rect(barX, barY, barW, barH, {
      fill: theme.card,
      stroke: theme.border,
      'stroke-width': '1',
      rx: '7',
    }),
    rect(barX + 2, barY + 2, 0, barH - 4, {
      fill: theme.squares[3],
      rx: '5',
      class: 'bar-fill anim',
    }),
  ]);

  // "Everything up-to-date" - INCREASED to 17px
  inner += text(W / 2, 98, 'Everything up-to-date', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '17',
    fill: theme.secondaryText,
    'text-anchor': 'middle',
    class: 'footer-text anim',
  });

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

/**
 * Projects heading card
 */
export function buildProjectsHeadingCard(config, githubData, themeName) {
  const theme = COLORS[themeName];
  const W = WIDTH_FULL_LOCAL;
  const H = 80;

  const css = `
    .anim { animation: none; opacity: 0; }
    @keyframes fadeIn { to { opacity: 1; } }
    .heading { animation: fadeIn 0.5s ease-out forwards; }
  `;

  let inner = '';
  inner += cardBackground(W, H, theme);

  inner += text(30, 50, '$ gh repo list --pinned', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '22', // INCREASED from 14
    'font-weight': 'bold',
    fill: theme.text,
    class: 'heading anim',
  });

  inner += styleTag(css + reducedMotionMedia());

  return svgWrapper(W, H, inner);
}

// Helper functions
function getLangColor(name, theme) {
  const colors = {
    'Python': '#3776AB',
    'Java': '#ED8B00',
    'PHP': '#777BB4',
    'JavaScript': '#F7DF1E',
    'TypeScript': '#3178C6',
    'SQL': '#4479A1',
  };
  return colors[name] || theme.text;
}

function getContributionShade(count, theme) {
  if (count === 0) return theme.squares[0];
  if (count <= 2) return theme.squares[1];
  if (count <= 4) return theme.squares[2];
  if (count <= 6) return theme.squares[3];
  return theme.squares[4];
}

function generateSampleYear() {
  // 53 weeks x 7 days of sample data
  const weeks = [];
  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      // Random but realistic distribution
      const rand = Math.random();
      if (rand < 0.4) week.push(0);
      else if (rand < 0.6) week.push(1);
      else if (rand < 0.8) week.push(2);
      else if (rand < 0.9) week.push(3);
      else week.push(4);
    }
    weeks.push(week);
  }
  return weeks;
}

function getLinkIcon(name, theme) {
  const size = 20; // Target size 20x20
  const fill = theme.text;

  // Map config icon names to simple-icons slugs
  const iconMap = {
    github: 'github',
    linkedin: 'linkedin',
    mail: 'gmail',
  };

  const slug = iconMap[name];
  if (!slug || !simpleIcons[`si${slug.charAt(0).toUpperCase() + slug.slice(1)}`]) {
    // Fallback: simple circle
    return `<circle cx="0" cy="0" r="10" fill="${fill}"/>`;
  }

  const iconKey = `si${slug.charAt(0).toUpperCase() + slug.slice(1)}`;
  const icon = simpleIcons[iconKey];

  const pathData = icon.path;
  const brandColor = '#' + icon.hex;

  // Scale from 24x24 viewBox to 20x20
  const scale = size / 24;
  const tx = -12 * scale; // Center at 0,0
  const ty = -12 * scale;

  return `<path d="${pathData}" fill="${brandColor}" transform="translate(${tx}, ${ty}) scale(${scale})"/>`;
}