/**
 * Main Render Script
 * Generates all SVG cards (light & dark) and writes README.md
 */

import fs from 'fs';
import path from 'path';

import { buildHeaderCard, buildAboutCard, buildStackCard } from './cards-part1.mjs';
import {
  buildStatsCard,
  buildLanguagesCard,
  buildStreakCard,
  buildProjectsCards,
  buildProjectsHeadingCard,
  buildLinksCards,
  buildFooterCard
} from './cards-part2.mjs';

const CONFIG_PATH = path.resolve('profile/config.json');
const DATA_PATH = path.resolve('profile/data/github.json');
const CARDS_DIR = path.resolve('profile/cards');
const README_PATH = path.resolve('README.md');

async function main() {
  console.log('🎨 Rendering profile cards...');

  // Load config and data
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  const githubData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

  // Ensure cards directory exists
  fs.mkdirSync(CARDS_DIR, { recursive: true });

  // Card definitions: { id, builder, themes, width, height }
  const cards = [
    // Full-width cards
    { id: 'header', builder: buildHeaderCard, themes: ['light', 'dark'], width: 1280, height: 420 },
    { id: 'about', builder: buildAboutCard, themes: ['light', 'dark'], width: 1280, height: 420 },
    { id: 'stack', builder: buildStackCard, themes: ['light', 'dark'], width: 1280, height: 420 },
    { id: 'streak', builder: buildStreakCard, themes: ['light', 'dark'], width: 1280, height: 420 },
    { id: 'projects-heading', builder: buildProjectsHeadingCard, themes: ['light', 'dark'], width: 1280, height: 80 },
    { id: 'footer', builder: buildFooterCard, themes: ['light', 'dark'], width: 1280, height: 120 },
    // Half-width cards
    { id: 'stats', builder: buildStatsCard, themes: ['light', 'dark'], width: 630, height: 350 },
    { id: 'languages', builder: buildLanguagesCard, themes: ['light', 'dark'], width: 630, height: 350 },
    // Project cards (4 half-width)
    ...config.projects.map((p, i) => ({
      id: `project-${i + 1}`,
      builder: (cfg, data, theme) => buildProjectsCards(cfg, theme)[i],
      themes: ['light', 'dark'],
      width: 630,
      height: 310,
    })),
    // Link cards (3 small) - 300px wide for better text fit
    ...config.links.map((l, i) => ({
      id: `link-${l.label.toLowerCase()}`,
      builder: (cfg, data, theme) => buildLinksCards(cfg, theme)[i],
      themes: ['light', 'dark'],
      width: 300,
      height: 80,
    })),
  ];

  // Generate all cards
  const generated = {};

  for (const card of cards) {
    for (const theme of card.themes) {
      const filename = `${card.id}-${theme}.svg`;
      const filepath = path.join(CARDS_DIR, filename);

      try {
        const svg = await card.builder(config, githubData, theme);

        // Validate SVG
        if (!svg.includes('<svg') || !svg.includes('</svg>')) {
          throw new Error('Invalid SVG output');
        }

        fs.writeFileSync(filepath, svg, 'utf-8');
        console.log(`  ✓ ${filename} (${card.width}x${card.height})`);

        if (!generated[card.id]) generated[card.id] = {};
        generated[card.id][theme] = filename;

      } catch (err) {
        console.error(`  ✗ ${filename}: ${err.message}`);
      }
    }
  }

  // Generate README.md
  const readme = generateReadme(config, generated);
  fs.writeFileSync(README_PATH, readme, 'utf-8');
  console.log('\n✓ README.md generated');

  // Summary
  console.log('\n📊 Summary:');
  console.log(`  Cards generated: ${Object.keys(generated).length * 2}`);
  console.log(`  Output dir: ${CARDS_DIR}`);
  console.log(`  README: ${README_PATH}`);
}

function generateReadme(config, generated) {
  const username = config.github.username;
  const branch = config.github.defaultBranch;
  const baseUrl = `https://raw.githubusercontent.com/${username}/${username}/${branch}/profile/cards`;
  const cacheBust = '?v=4'; // Cache-busting for GitHub camo proxy

  const lines = [];

  // Helper to create picture element for light/dark
  function picture(cardId, alt, width = '100%') {
    const light = generated[cardId]?.light;
    const dark = generated[cardId]?.dark;
    if (!light || !dark) return `<!-- Missing: ${cardId} -->`;

    return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${baseUrl}/${dark}${cacheBust}">
  <img src="${baseUrl}/${light}${cacheBust}" alt="${alt}" width="${width}">
</picture>`;
  }

  // Helper for clickable picture (wrapped in <a>)
  function clickablePicture(cardId, alt, url, width = '100%') {
    const pic = picture(cardId, alt, width);
    return `<a href="${url}" target="_blank" rel="noopener noreferrer">${pic}</a>`;
  }

  // Helper for half-width pair
  function pair(leftId, rightId, leftAlt, rightAlt) {
    return `<table width="100%">
  <tr>
    <td width="49%" align="center">${picture(leftId, leftAlt, '100%')}</td>
    <td width="49%" align="center">${picture(rightId, rightAlt, '100%')}</td>
  </tr>
</table>`;
  }

  // Helper for clickable project pair
  function projectPair(leftIdx, rightIdx) {
    const left = config.projects[leftIdx];
    const right = config.projects[rightIdx];
    return `<table width="100%">
  <tr>
    <td width="49%" align="center">${clickablePicture(`project-${leftIdx + 1}`, left.name, left.url, '100%')}</td>
    <td width="49%" align="center">${clickablePicture(`project-${rightIdx + 1}`, right.name, right.url, '100%')}</td>
  </tr>
</table>`;
  }

  // Helper for 3 equal-width items (33% each to fill row)
  function thirdRow(items) {
    const cells = items.map(({ id, alt, url }) =>
      `<td width="33%" align="center">${clickablePicture(id, alt, url, '100%')}</td>`
    ).join('');
    return `<table width="100%"><tr>${cells}</tr></table>`;
  }

  // Header
  lines.push(picture('header', `${config.profile.name} Banner`, '100%'));
  lines.push('');

  // About (no ## heading - card has its own terminal title bar)
  lines.push(picture('about', 'Git Log History', '100%'));
  lines.push('');

  // Stack (no ## heading - card has its own terminal title bar)
  lines.push(picture('stack', 'Tech Stack', '100%'));
  lines.push('');

  // Stats & Languages pair (no ## heading)
  lines.push(pair('stats', 'languages', 'Repository Stats', 'Top Languages'));
  lines.push('');

  // Streak (no ## heading - card has its own terminal title bar)
  lines.push(picture('streak', 'Yearly Contribution Graph & Streaks', '100%'));
  lines.push('');

  // Projects (no ## heading - projects-heading card has its own terminal title bar)
  lines.push(picture('projects-heading', 'Pinned Repositories', '100%'));
  lines.push('');

  // Project cards in pairs - wrapped in <a> for clickability
  for (let i = 0; i < config.projects.length; i += 2) {
    const left = config.projects[i];
    const right = config.projects[i + 1];

    if (right) {
      lines.push(projectPair(i, i + 1));
    } else {
      // Single project - use full-width table row for consistent alignment
      lines.push(`<table width="100%"><tr><td align="center">${clickablePicture(`project-${i + 1}`, left.name, left.url, '49%')}</td></tr></table>`);
    }
    lines.push('');
  }

  // Links (no ## heading - each link card is self-contained) - 3 equal-width buttons, clickable
  lines.push(thirdRow(
    config.links.map((l, i) => ({ id: `link-${l.label.toLowerCase()}`, alt: l.label, url: l.url }))
  ));
  lines.push('');

  // Footer
  lines.push('---');
  lines.push('');
  lines.push(picture('footer', 'Git Push', '100%'));
  lines.push('');

  // Data source note
  const isSample = true; // Check if any card has sample data
  lines.push(`<sub>Generated from GitHub data • Last updated: ${new Date().toISOString().split('T')[0]}</sub>`);

  return lines.join('\n');
}

main().catch(err => {
  console.error('Render failed:', err);
  process.exit(1);
});