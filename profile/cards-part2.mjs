/**
 * Card Builders Part 2: Stats, Languages, Streak, Projects, Links, Footer
 */

import {
  WIDTH_HALF, WIDTH_FULL, COLORS, esc, styleTag, rect, circle, text, tspan, line, path, g, animate,
  staggerBegin, squareGrid, svgWrapper, cardBackground, sampleDataBadge, reducedMotionMedia,
} from './svg-helpers.mjs';

// Local alias for WIDTH_FULL
const WIDTH_FULL_LOCAL = WIDTH_FULL;

/**
 * Card 4: Stats (630x350) - half width
 * Towers of stacked blocks for commits, PRs, issues, stars, repos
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
  const baseY = H - 60;
  const maxHeight = 220;
  const blockH = 12;
  const blockGap = 2;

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
  inner += text(30, 35, '$ gh api user --jq stats', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '13',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // Stats columns
  stats.forEach((stat, i) => {
    const x = startX + i * (colWidth + gapX);
    const numBlocks = Math.max(1, Math.ceil(Math.log10(stat.value + 1) / Math.log10(maxVal + 1) * (maxHeight / (blockH + blockGap))));
    const actualBlocks = Math.min(numBlocks, Math.ceil(maxHeight / (blockH + blockGap)));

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

    // Value on top
    inner += text(x + colWidth / 2, baseY - actualBlocks * (blockH + blockGap) - 10, stat.value.toLocaleString(), {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '16',
      'font-weight': 'bold',
      fill: theme.text,
      'text-anchor': 'middle',
      class: 'stat-value anim',
      style: `animation-delay: ${i * 0.15 + actualBlocks * 0.04 + 0.1}s;`,
    });

    // Icon + label
    inner += text(x + colWidth / 2, baseY + 30, '', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '12',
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
  const gridY = 70;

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

  // Title
  inner += text(30, 35, '$ gh api user --jq languages', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '13',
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

  // Legend
  const legendY = gridY + gridSize * (cellSize + cellGap) + 20;
  langSquares.forEach((lang, i) => {
    const color = getLangColor(lang.name, theme);
    const lx = 30 + (i % 3) * 190;
    const ly = legendY + Math.floor(i / 3) * 28;
    const delay = 0.8 + i * 0.1;

    inner += g([
      rect(lx, ly - 10, 14, 14, { fill: color, rx: '3' }),
      text(lx + 20, ly + 2, '', {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': '11',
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
  const gridY = 50;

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

  // Title
  inner += text(30, 35, '$ git log --since="1 year ago" --format="%ad" --date=short', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '13',
    'font-weight': 'bold',
    fill: theme.text,
  });

  // Month labels
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  months.forEach((m, mi) => {
    const weekApprox = mi * 4.33;
    const mx = gridX + weekApprox * (cellSize + cellGap);
    inner += text(mx, gridY - 8, m, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '9',
      fill: theme.secondaryText,
      'text-anchor': 'middle',
    });
  });

  // Day labels (Mon, Wed, Fri)
  const dayLabels = ['Mon', 'Wed', 'Fri'];
  dayLabels.forEach((d, di) => {
    const dy = gridY + (di * 2 + 1) * (cellSize + cellGap) + cellSize / 2 + 2;
    inner += text(gridX - 10, dy, d, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '8',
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
  const panelY = gridY + days * (cellSize + cellGap) + 30;
  const panelW = 400;
  const panelX = (W - panelW) / 2;

  inner += g([
    rect(panelX, panelY, panelW, 80, {
      fill: theme.card,
      stroke: theme.border,
      'stroke-width': '1',
      rx: '8',
    }),
    text(panelX + 20, panelY + 28, '▓ Total Contributions', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '13',
      fill: theme.secondaryText,
      class: 'stat-box anim',
      style: 'animation-delay: 0.5s;',
    }) + tspan(` ${totalContrib.toLocaleString()}`, { fill: theme.text, 'font-weight': 'bold', 'font-size': '16' }),
    text(panelX + 20, panelY + 58, '▓ Current Streak', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '13',
      fill: theme.secondaryText,
      class: 'stat-box anim',
      style: 'animation-delay: 0.6s;',
    }) + tspan(` ${currentStreak} days`, { fill: theme.text, 'font-weight': 'bold', 'font-size': '16' }),
    text(panelX + 200, panelY + 58, '▓ Longest Streak', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '13',
      fill: theme.secondaryText,
      class: 'stat-box anim',
      style: 'animation-delay: 0.7s;',
    }) + tspan(` ${longestStreak} days`, { fill: theme.text, 'font-weight': 'bold', 'font-size': '16' }),
  ]);

  // Intensity legend
  inner += g([
    text(W - 180, panelY + 15, 'Less', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '9',
      fill: theme.secondaryText,
    }),
    text(W - 30, panelY + 15, 'More', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '9',
      fill: theme.secondaryText,
      'text-anchor': 'end',
    }),
    ...theme.squares.map((color, i) =>
      rect(W - 160 + i * 30, panelY + 20, 22, 12, { fill: color, rx: '2' })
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
  const H = 280;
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

    // Repo name
    inner += text(20, 35, proj.name, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '14',
      'font-weight': 'bold',
      fill: theme.text,
      class: 'project-name anim',
      style: `animation-delay: ${delay}s;`,
    });

    // Language dot
    inner += circle(W - 30, 30, 6, {
      fill: langColor,
      class: 'project-name anim',
      style: `animation-delay: ${delay}s;`,
    });

    // Description
    inner += text(20, 65, proj.description, {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11',
      fill: theme.secondaryText,
      class: 'project-desc anim',
      style: `animation-delay: ${delay + 0.1}s;`,
    });

    // Tags
    const tagsY = 110;
    proj.tags.forEach((tag, ti) => {
      const tx = 20 + ti * 80;
      inner += g([
        rect(tx, tagsY - 14, tag.length * 6 + 16, 22, {
          fill: theme.card,
          stroke: theme.border,
          'stroke-width': '1',
          rx: '11',
        }),
        text(tx + 8, tagsY + 2, tag, {
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '10',
          fill: theme.secondaryText,
        }),
      ], { class: 'project-tags anim', style: `animation-delay: ${delay + 0.2 + ti * 0.05}s;` });
    });

    // Link indicator
    inner += text(20, H - 20, '▶ View on GitHub', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '10',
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
 * Card 8: Links (4 small buttons)
 */
export function buildLinksCards(config, themeName) {
  const theme = COLORS[themeName];
  const W = 280;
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
      g([
        iconSvg,
        text(W / 2 + 10, H / 2 + 4, link.label, {
          'font-family': 'JetBrains Mono, monospace',
          'font-size': '13',
          'font-weight': '500',
          fill: theme.text,
          'text-anchor': 'middle',
        }),
      ], { transform: `translate(${W / 2 - 60}, 0)` }),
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

  // Command
  inner += text(40, 35, '$ git push origin main', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '14',
    fill: theme.text,
    class: 'footer-text anim',
  });

  // Progress bar
  const barX = 40;
  const barY = 55;
  const barW = W - 80;
  const barH = 12;

  inner += g([
    rect(barX, barY, barW, barH, {
      fill: theme.card,
      stroke: theme.border,
      'stroke-width': '1',
      rx: '6',
    }),
    rect(barX + 2, barY + 2, 0, barH - 4, {
      fill: theme.squares[3],
      rx: '4',
      class: 'bar-fill anim',
    }),
  ]);

  // "Everything up-to-date"
  inner += text(W / 2, 95, 'Everything up-to-date', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '12',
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

  inner += text(30, 45, '$ gh repo list --pinned', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '14',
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
  const size = 20;
  const fill = theme.text;

  const icons = {
    github: `<path d="M 0 10 C 0 4.5 4.5 0 10 0 C 15.5 0 20 4.5 20 10 C 20 15.5 15.5 20 10 20 C 4.5 20 0 15.5 0 10 Z" fill="${fill}" transform="translate(-10, -10) scale(0.8)"/>`,
    linkedin: `<rect x="-10" y="-10" width="20" height="20" rx="3" fill="${fill}"/><text x="0" y="4" font-size="12" text-anchor="middle" fill="#fff">in</text>`,
    mail: `<path d="M -12 -8 L 0 4 L 12 -8 L 12 8 L -12 8 Z" fill="none" stroke="${fill}" stroke-width="2"/><path d="M -10 -6 L 0 4 L 10 -6" fill="none" stroke="${fill}" stroke-width="1.5"/>`,
  };

  return icons[name] || `<circle cx="0" cy="0" r="10" fill="${fill}"/>`;
}

