import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch';

const CONFIG_PATH = path.resolve('profile/config.json');
const DATA_DIR = path.resolve('profile/data');
const OUTPUT_PATH = path.resolve(DATA_DIR, 'github.json');

async function main() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  const username = config.github.username;
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    console.log('No GITHUB_TOKEN set — skipping live fetch. Using sample data.');
    writeSampleData();
    return;
  }

  console.log(`Fetching GitHub data for ${username}...`);

  const query = `
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
          startedAt
        }
        repositories(first: 100, privacy: PUBLIC, ownerAffiliations: OWNER, orderBy: {field: STARGAZERS, direction: DESC}) {
          totalCount
          nodes {
            name
            stargazerCount
            primaryLanguage { name }
            languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
        pullRequests(first: 1, orderBy: {field: CREATED_AT, direction: DESC}) {
          totalCount
        }
        issues(first: 1, orderBy: {field: CREATED_AT, direction: DESC}) {
          totalCount
        }
        followers {
          totalCount
        }
        contributionsCollection {
          totalCommitContributions
        }
      }
    }
  `;

  try {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v4+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables: { username } }),
    });

    if (!response.ok) {
      throw new Error(`GraphQL error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    if (data.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(data.errors)}`);
    }

    const user = data.data.user;
    const calendar = user.contributionsCollection.contributionCalendar;
    const weeks = calendar.weeks;

    // Calculate streak
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const week of weeks) {
      for (const day of week.contributionDays) {
        const dayDate = new Date(day.date);
        dayDate.setHours(0, 0, 0, 0);
        if (day.contributionCount > 0) {
          tempStreak++;
          longestStreak = Math.max(longestStreak, tempStreak);
          if (dayDate >= today || (currentStreak > 0 && dayDate >= new Date(today.getTime() - currentStreak * 86400000))) {
            currentStreak = tempStreak;
          }
        } else {
          if (currentStreak > 0 && dayDate < new Date(today.getTime() - currentStreak * 86400000)) {
            // streak broken before current streak started
          }
          tempStreak = 0;
        }
      }
    }

    // Language stats
    const langBytes = {};
    let totalBytes = 0;
    for (const repo of user.repositories.nodes) {
      for (const edge of repo.languages.edges) {
        const lang = edge.node.name;
        const size = edge.size;
        langBytes[lang] = (langBytes[lang] || 0) + size;
        totalBytes += size;
      }
    }

    const languages = Object.entries(langBytes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, bytes]) => ({
        name,
        percentage: totalBytes > 0 ? Math.round((bytes / totalBytes) * 1000) / 10 : 0,
        bytes,
      }));

    // Monthly contributions
    const monthly = {};
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        const d = new Date(day.date);
        const key = d.toLocaleString('default', { month: 'short' });
        monthly[key] = (monthly[key] || 0) + day.contributionCount;
      }
    }

    const result = {
      fetchedAt: new Date().toISOString(),
      username,
      commits: user.contributionsCollection.totalCommitContributions,
      prs: user.pullRequests.totalCount,
      issues: user.issues.totalCount,
      stars: user.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
      repos: user.repositories.totalCount,
      followers: user.followers.totalCount,
      totalContributions: calendar.totalContributions,
      currentStreak,
      longestStreak,
      languages,
      monthly,
      weeks: weeks.map(w => w.contributionDays.map(d => ({ date: d.date, count: d.contributionCount }))),
    };

    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2));
    console.log('✓ Fetched and saved to', OUTPUT_PATH);

  } catch (err) {
    console.error('Fetch failed:', err.message);
    console.log('Falling back to sample data...');
    writeSampleData();
  }
}

function writeSampleData() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const sample = {
    fetchedAt: new Date().toISOString(),
    username: 'oblackx',
    sampleData: true,
    commits: 1247,
    prs: 89,
    issues: 34,
    stars: 156,
    repos: 23,
    followers: 42,
    totalContributions: 342,
    currentStreak: 27,
    longestStreak: 63,
    languages: [
      { name: 'Python', percentage: 38.5, bytes: 485000 },
      { name: 'Java', percentage: 24.2, bytes: 305000 },
      { name: 'PHP', percentage: 18.7, bytes: 236000 },
      { name: 'JavaScript', percentage: 12.3, bytes: 155000 },
      { name: 'TypeScript', percentage: 4.8, bytes: 60000 },
      { name: 'SQL', percentage: 1.5, bytes: 19000 },
    ],
    monthly: {
      Jan: 28, Feb: 31, Mar: 35, Apr: 29,
      May: 33, Jun: 26, Jul: 30, Aug: 25,
      Sep: 27, Oct: 31, Nov: 28, Dec: 19
    },
    weeks: [],
  };
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sample, null, 2));
  console.log('✓ Sample data written to', OUTPUT_PATH);
}

main();