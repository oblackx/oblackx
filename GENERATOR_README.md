# GitHub Profile README Generator

A dark-mode terminal + square-mosaic aesthetic GitHub profile generator for `oblackx`.

## Quick Start

### 1. Configure Your Profile

Edit `profile.config.json` with your details:

```json
{
  "user": {
    "github_username": "oblackx",
    "display_name": "OBLACKX",
    "full_name": "Mohammed Amine ELBOUHALI",
    "role": "Computer Engineering Student | Full-Stack & AI/RAG Developer",
    "location": "Marrakech, Morocco",
    "email": "amineelbouhali6@gmail.com",
    "linkedin": "mohammed-amine-elbouhali",
    "avatar_path": "avatar.png"
  },
  ...
}
```

### 2. Add Your Avatar (Optional)

Drop a square photo as `avatar.png` (200x200 recommended) in the repo root. The generator will create a crimson mosaic portrait from it.

**No photo?** The generator creates a clean placeholder automatically.

### 3. Generate Locally

```bash
pip install pillow
python generate_readme.py
```

This creates:
- `README.md` - Your new profile README
- `assets/hero-banner.svg` - Terminal-style hero with mosaic avatar
- `assets/stats.svg` - Square-block bar chart for repo stats
- `assets/languages.svg` - 100-block grid for language breakdown
- `assets/streak.svg` - Contribution heatmap + streak stats
- `assets/mosaic-avatar.svg` - Mosaic portrait (if avatar.png exists)

### 4. Deploy

Commit and push to your `oblackx` repository (the special repo named after your username):

```bash
git add README.md assets/ profile.config.json
git commit -m "feat: new terminal mosaic profile"
git push
```

## Automation (GitHub Actions)

The workflow `.github/workflows/update-profile.yml` runs **daily at 02:00 UTC** and:

1. Fetches live GitHub stats via GraphQL (if `GITHUB_TOKEN` available)
2. Updates `profile.config.json` with real data
3. Regenerates all SVGs and `README.md`
4. Commits and pushes changes

**No token?** Works perfectly with fallback values from `profile.config.json`.

### Manual Trigger

Go to **Actions → Update Profile README → Run workflow** to update on demand.

## Customization

### Colors (in `profile.config.json`)

```json
"theme": {
  "dark": {
    "bg": "#0d1117",
    "fg": "#c9d1d9",
    "accent": "#ff2a4b",      // Crimson primary
    "accent_dim": "#e63946",  // Crimson variant
    "grid": "#21262d",
    "muted": "#8b949e"
  },
  "light": { ... }
}
```

### Sections

| Section | Config Key | Style |
|---------|------------|-------|
| Hero Banner | `user` | Terminal + mosaic avatar |
| About | `about.milestones` | `git log --graph` |
| Stack | `stack` | `ls ./stack/` tree |
| Stats | `stats` | Square-block bars |
| Languages | `languages` | 100-block grid |
| Streak | `streak` | Heatmap + stats |
| Projects | `projects` | `gh repo list --pinned` |
| Footer | `user` | Terminal connect.sh |

## Restore Previous Version

```bash
# Option 1: Checkout backup branch
git checkout backup/v1-classic-readme -- .

# Option 2: Restore from backup folder
cp -r backup-v1/* .

# Option 3: Git tag
git checkout v1-backup -- .
```

## File Structure

```
oblackx/
├── profile.config.json          # Single source of truth
├── generate_readme.py           # Main generator
├── svg_generators.py            # SVG creation logic
├── scripts/
│   └── fetch_github_stats.py    # GitHub GraphQL fetcher
├── .github/workflows/
│   └── update-profile.yml       # Daily automation
├── assets/                      # Generated SVGs (auto)
│   ├── hero-banner.svg
│   ├── stats.svg
│   ├── languages.svg
│   └── streak.svg
├── avatar.png                   # Your photo (optional)
├── avatar-placeholder.svg       # Reference placeholder
├── README.md                    # Generated profile
├── GENERATOR_README.md          # This file
└── backup-v1/                   # v1 backup (readonly)
```

## Requirements

- Python 3.10+
- `pillow` (for mosaic avatar generation)
- `requests` (for GitHub API, in Actions only)

Install locally:
```bash
pip install pillow requests
```

## License

MIT — Feel free to fork and customize for your own profile!