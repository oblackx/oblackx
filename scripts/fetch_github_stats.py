#!/usr/bin/env python3
"""
Fetch real GitHub stats using GraphQL API
Updates profile.config.json with live data
Falls back to existing values on failure
"""

import json
import os
import sys
from pathlib import Path
from datetime import datetime, timedelta

import requests


def fetch_github_data(username: str, token: str) -> dict:
    """Fetch comprehensive GitHub stats via GraphQL."""
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github.v4+json",
    }

    # GraphQL query for user stats
    query = """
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
        contributionsCollection {
          totalCommitContributions
        }
      }
    }
    """

    variables = {"username": username}

    response = requests.post(
        "https://api.github.com/graphql",
        json={"query": query, "variables": variables},
        headers=headers,
        timeout=30
    )

    if response.status_code != 200:
        raise Exception(f"GraphQL error: {response.status_code} - {response.text}")

    data = response.json()
    if "errors" in data:
        raise Exception(f"GraphQL errors: {data['errors']}")

    return data["data"]["user"]


def calculate_streak(weeks_data) -> dict:
    """Calculate current and longest streak from contribution calendar."""
    # Flatten all contribution days
    all_days = []
    for week in weeks_data:
        for day in week["contributionDays"]:
            all_days.append({
                "date": day["date"],
                "count": day["contributionCount"]
            })

    # Sort by date
    all_days.sort(key=lambda x: x["date"])

    # Calculate streaks
    current_streak = 0
    longest_streak = 0
    temp_streak = 0

    today = datetime.utcnow().date()
    yesterday = today - timedelta(days=1)

    # Check from most recent backwards
    for day in reversed(all_days):
        day_date = datetime.fromisoformat(day["date"]).date()
        if day["count"] > 0:
            if day_date == today or day_date == yesterday or (current_streak > 0 and day_date == yesterday - timedelta(days=current_streak)):
                current_streak += 1
            temp_streak += 1
            longest_streak = max(longest_streak, temp_streak)
        else:
            if current_streak > 0 and day_date < yesterday - timedelta(days=current_streak):
                break  # Streak broken
            temp_streak = 0

    # Monthly breakdown
    monthly = {}
    for day in all_days:
        dt = datetime.fromisoformat(day["date"])
        month_key = dt.strftime("%b")
        if month_key not in monthly:
            monthly[month_key] = 0
        monthly[month_key] += day["count"]

    # Ensure all months present
    for m in ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]:
        if m not in monthly:
            monthly[m] = 0

    total = sum(monthly.values())

    return {
        "yearly_total": total,
        "current_streak": current_streak,
        "longest_streak": longest_streak,
        "contributions_by_month": monthly
    }


def calculate_languages(repos) -> list:
    """Calculate language breakdown from repositories."""
    lang_bytes = {}
    total_bytes = 0

    for repo in repos:
        for edge in repo.get("languages", {}).get("edges", []):
            lang = edge["node"]["name"]
            size = edge["size"]
            lang_bytes[lang] = lang_bytes.get(lang, 0) + size
            total_bytes += size

    if total_bytes == 0:
        return []

    # Sort by percentage
    sorted_langs = sorted(
        [(lang, bytes_) for lang, bytes_ in lang_bytes.items()],
        key=lambda x: x[1],
        reverse=True
    )

    # Color map
    lang_colors = {
        "Python": "#3776AB", "JavaScript": "#F7DF1E", "TypeScript": "#3178C6",
        "Java": "#ED8B00", "PHP": "#777BB4", "SQL": "#4479A1",
        "HTML": "#E34F26", "CSS": "#1572B6", "Go": "#00ADD8",
        "Rust": "#DEA584", "C++": "#00599C", "C": "#A8B9CC",
        "Shell": "#89E051", "Dockerfile": "#2496ED", "Vue": "#4FC08D"
    }

    result = []
    for lang, bytes_ in sorted_langs[:8]:
        pct = (bytes_ / total_bytes) * 100
        if pct < 0.5:
            continue
        result.append({
            "name": lang,
            "percentage": round(pct, 1),
            "color": lang_colors.get(lang, "#8b949e")
        })

    return result


def update_config(config_path: str, stats: dict) -> bool:
    """Update profile.config.json with new stats."""
    with open(config_path, "r", encoding="utf-8") as f:
        config = json.load(f)

    # Update stats
    config["stats"] = {
        "commits": stats.get("total_commits", config["stats"]["commits"]),
        "prs": stats.get("prs", config["stats"]["prs"]),
        "issues": stats.get("issues", config["stats"]["issues"]),
        "stars": stats.get("stars", config["stats"]["stars"]),
        "repos": stats.get("repos", config["stats"]["repos"])
    }

    # Update languages
    if stats.get("languages"):
        config["languages"] = stats["languages"]

    # Update streak
    if stats.get("streak"):
        config["streak"] = stats["streak"]

    # Write back
    with open(config_path, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2, ensure_ascii=False)

    return True


def main():
    username = "oblackx"
    token = os.environ.get("GITHUB_TOKEN")

    if not token:
        print("⚠️ No GITHUB_TOKEN provided, skipping live stats fetch")
        return 0

    config_path = Path(__file__).parent.parent / "profile.config.json"

    try:
        print(f"🔍 Fetching GitHub stats for {username}...")
        user_data = fetch_github_data(username, token)

        # Extract stats
        repos = user_data.get("repositories", {}).get("nodes", [])
        contributions = user_data.get("contributionsCollection", {})
        calendar = contributions.get("contributionCalendar", {})

        total_commits = contributions.get("totalCommitContributions", 0)
        prs = user_data.get("pullRequests", {}).get("totalCount", 0)
        issues = user_data.get("issues", {}).get("totalCount", 0)
        stars = sum(r.get("stargazerCount", 0) for r in repos)
        repo_count = user_data.get("repositories", {}).get("totalCount", 0)

        # Calculate streak
        streak = calculate_streak(calendar.get("weeks", []))

        # Calculate languages
        languages = calculate_languages(repos)

        stats = {
            "total_commits": total_commits,
            "prs": prs,
            "issues": issues,
            "stars": stars,
            "repos": repo_count,
            "streak": streak,
            "languages": languages
        }

        print(f"📊 Stats fetched:")
        print(f"   Commits: {total_commits:,}")
        print(f"   PRs: {prs}")
        print(f"   Issues: {issues}")
        print(f"   Stars: {stars}")
        print(f"   Repos: {repo_count}")
        print(f"   Yearly contributions: {streak['yearly_total']}")
        print(f"   Current streak: {streak['current_streak']} days")
        print(f"   Longest streak: {streak['longest_streak']} days")
        print(f"   Top languages: {', '.join(l['name'] for l in languages[:5])}")

        update_config(str(config_path), stats)
        print("✅ profile.config.json updated with live data!")

    except Exception as e:
        print(f"❌ Error fetching stats: {e}")
        print("📝 Keeping existing config values as fallback")
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())