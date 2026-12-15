/**
 * SVG Helper Utilities
 * Shared functions for building SVG cards
 */

export const WIDTH_FULL = 1280;
export const WIDTH_HALF = 630;

export function reducedMotionMedia() {
  return '@media (prefers-reduced-motion: reduce) { .anim { animation: none !important; opacity: 1 !important; } }';
}

export const COLORS = {
  light: {
    card: '#FBF3EC',
    border: '#EAD3CC',
    text: '#1E0B0C',
    secondaryText: '#7A5E5A',
    squares: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
  },
  dark: {
    card: '#140A0B',
    border: '#2E1A1C',
    text: '#FBF3EC',
    secondaryText: '#A98F8B',
    squares: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
  },
};

export function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function base64Font() {
  // Return a small base64 subset of JetBrains Mono for embedding
  // In production, you'd use subset-font to generate this
  // For now, return empty string to use system font fallback
  return '';
}

export function cssKeyframes(animationName, frames) {
  let css = `@keyframes ${animationName} {`;
  for (const [pct, props] of Object.entries(frames)) {
    css += `${pct} { ${Object.entries(props).map(([k, v]) => `${k}: ${v};`).join(' ')} }`;
  }
  css += '}';
  return css;
}

export function lightDarkMedia(lightCSS, darkCSS) {
  return `
    @media (prefers-color-scheme: light) { ${lightCSS} }
    @media (prefers-color-scheme: dark) { ${darkCSS} }
  `;
}

export function styleTag(css) {
  return `<style><![CDATA[${css}]]></style>`;
}

export function defsTag(content) {
  return `<defs>${content}</defs>`;
}

export function rect(x, y, w, h, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${a} />`;
}

export function circle(cx, cy, r, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" ${a} />`;
}

export function text(x, y, content, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<text x="${x}" y="${y}" ${a}>${esc(content)}</text>`;
}

export function tspan(content, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<tspan ${a}>${esc(content)}</tspan>`;
}

export function line(x1, y1, x2, y2, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${a} />`;
}

export function path(d, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<path d="${d}" ${a} />`;
}

export function g(children, attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<g ${a}>${children}</g>`;
}

export function animate(attributeName, values, dur, begin = '0s', repeatCount = 'indefinite', attrs = {}) {
  const a = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<animate attributeName="${attributeName}" values="${values}" dur="${dur}" begin="${begin}" repeatCount="${repeatCount}" ${a} />`;
}

export function animateTransform(type, values, dur, begin = '0s', repeatCount = 'indefinite') {
  return `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}" begin="${begin}" repeatCount="${repeatCount}" />`;
}

/**
 * Create a staggered entrance animation for squares
 * @param {number} index - Square index
 * @param {number} total - Total squares
 * @param {number} baseDelay - Base delay in seconds
 * @param {number} stagger - Stagger per square
 * @returns {string} begin attribute value
 */
export function staggerBegin(index, total, baseDelay = 0.5, stagger = 0.03) {
  return `${baseDelay + index * stagger}s`;
}

/**
 * Generate grid of squares with ripple animation
 */
export function squareGrid(opts) {
  const {
    x, y, cols, rows, size, gap,
    fill = 'currentColor',
    getOpacity = () => 1,
    getDelay = () => 0,
    className = 'square',
    animateIn = true,
  } = opts;

  let svg = '';
  const total = cols * rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const sx = x + col * (size + gap);
      const sy = y + row * (size + gap);
      const opacity = getOpacity(i, col, row);
      const delay = getDelay(i, total);

      let square = `<rect x="${sx}" y="${sy}" width="${size}" height="${size}" fill="${fill}" opacity="${opacity}" class="${className}" rx="1.5" />`;

      if (animateIn && opacity > 0) {
        square = `<rect x="${sx}" y="${sy}" width="${size}" height="${size}" fill="${fill}" opacity="0" class="${className}" rx="1.5">
          <animate attributeName="opacity" values="0;${opacity}" dur="0.4s" begin="${delay}s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1" />
        </rect>`;
      }

      svg += square;
    }
  }

  return svg;
}

/**
 * Generate pixel font 5x7 pattern for a character
 */
export const PIXEL_FONT_5x7 = {
  'A': [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  'B': [0b11110, 0b10001, 0b10001, 0b11110, 0b10001, 0b10001, 0b11110],
  'C': [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110],
  'D': [0b11110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b11110],
  'E': [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111],
  'F': [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b10000],
  'G': [0b01110, 0b10001, 0b10000, 0b10111, 0b10001, 0b10001, 0b01110],
  'H': [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  'I': [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b11111],
  'J': [0b00111, 0b00010, 0b00010, 0b00010, 0b00010, 0b10010, 0b01100],
  'K': [0b10001, 0b10010, 0b10100, 0b11000, 0b10100, 0b10010, 0b10001],
  'L': [0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b10000, 0b11111],
  'M': [0b10001, 0b11011, 0b10101, 0b10101, 0b10001, 0b10001, 0b10001],
  'N': [0b10001, 0b11001, 0b10101, 0b10011, 0b10001, 0b10001, 0b10001],
  'O': [0b01110, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  'P': [0b11110, 0b10001, 0b10001, 0b11110, 0b10000, 0b10000, 0b10000],
  'Q': [0b01110, 0b10001, 0b10001, 0b10001, 0b10101, 0b10010, 0b01101],
  'R': [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  'S': [0b01110, 0b10001, 0b10000, 0b01110, 0b00001, 0b10001, 0b01110],
  'T': [0b11111, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  'U': [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01110],
  'V': [0b10001, 0b10001, 0b10001, 0b10001, 0b10001, 0b01010, 0b00100],
  'W': [0b10001, 0b10001, 0b10001, 0b10101, 0b10101, 0b11011, 0b10001],
  'X': [0b10001, 0b10001, 0b01010, 0b00100, 0b01010, 0b10001, 0b10001],
  'Y': [0b10001, 0b10001, 0b01010, 0b00100, 0b00100, 0b00100, 0b00100],
  'Z': [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b10000, 0b11111],
  '0': [0b01110, 0b10011, 0b10101, 0b10101, 0b11001, 0b10001, 0b01110],
  '1': [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  '2': [0b01110, 0b10001, 0b00001, 0b00010, 0b00100, 0b01000, 0b11111],
  '3': [0b11110, 0b00001, 0b00001, 0b01110, 0b00001, 0b00001, 0b11110],
  '4': [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  '5': [0b11111, 0b10000, 0b10000, 0b11110, 0b00001, 0b00001, 0b11110],
  '6': [0b01110, 0b10001, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  '7': [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  '8': [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  '9': [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  '-': [0b00000, 0b00000, 0b00000, 0b11111, 0b00000, 0b00000, 0b00000],
  '|': [0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100, 0b00100],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

/**
 * Render text as 5x7 pixel grid squares
 */
export function pixelText(opts) {
  const { text, x, y, squareSize = 4, gap = 1, fill = 'currentColor', charGap = 2, animateIn = true } = opts;

  let svg = '';
  let cursorX = x;

  for (const char of text.toUpperCase()) {
    const pattern = PIXEL_FONT_5x7[char] || PIXEL_FONT_5x7[' '];
    const charWidth = 5;

    for (let row = 0; row < 7; row++) {
      const bits = pattern[row];
      for (let col = 0; col < 5; col++) {
        if (bits & (1 << (4 - col))) {
          const sx = cursorX + col * (squareSize + gap);
          const sy = y + row * (squareSize + gap);

          let square = `<rect x="${sx}" y="${sy}" width="${squareSize}" height="${squareSize}" fill="${fill}" rx="0.5" />`;

          if (animateIn) {
            const delay = 0.3 + (cursorX - x) * 0.005 + row * 0.02;
            square = `<rect x="${sx}" y="${sy}" width="${squareSize}" height="${squareSize}" fill="${fill}" opacity="0" rx="0.5">
              <animate attributeName="opacity" values="0;1" dur="0.3s" begin="${delay}s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1" />
            </rect>`;
          }

          svg += square;
        }
      }
    }

    cursorX += charWidth * (squareSize + gap) + charGap;
  }

  return { svg, width: cursorX - x };
}

/**
 * SVG wrapper with viewBox and common attributes
 */
export function svgWrapper(width, height, innerContent, extraAttrs = {}) {
  const attrs = {
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    xmlns: 'http://www.w3.org/2000/svg',
    ...extraAttrs,
  };
  const attrStr = Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return `<svg ${attrStr}>${innerContent}</svg>`;
}

/**
 * Card background with border
 */
export function cardBackground(width, height, theme) {
  return g([
    rect(0, 0, width, height, { fill: theme.card, rx: 8 }),
    rect(0, 0, width, height, { fill: 'none', stroke: theme.border, 'stroke-width': 1, rx: 8 }),
  ]);
}

/**
 * Sample data badge
 */
export function sampleDataBadge(width, theme) {
  return text(width - 100, 20, 'Sample data', {
    'font-family': 'JetBrains Mono, monospace',
    'font-size': '10',
    fill: theme.secondaryText,
    'text-anchor': 'end',
    opacity: 0.7,
  });
}