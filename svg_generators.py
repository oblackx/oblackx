#!/usr/bin/env python3
"""
SVG Generators for GitHub Profile README
Creates terminal/mosaic aesthetic SVGs
"""

from typing import Dict, Any, List
import math


def generate_hero_banner(config: Dict[str, Any], theme: Dict[str, str]) -> str:
    """Generate hero banner SVG with mosaic avatar and terminal-style text."""
    user = config["user"]
    w, h = 1280, 320

    # Left side: mosaic avatar placeholder (240x240)
    # Right side: terminal text display

    avatar_size = 200
    avatar_x = 60
    avatar_y = (h - avatar_size) // 2

    text_x = avatar_x + avatar_size + 60
    text_y = avatar_y + 30

    accent = theme["accent"]
    accent_dim = theme["accent_dim"]
    bg = theme["bg"]
    fg = theme["fg"]
    muted = theme["muted"]
    grid = theme["grid"]

    svg = f'''<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="{w}" height="{h}" fill="{bg}"/>

  <!-- Subtle grid pattern -->
  <defs>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="{grid}" stroke-width="0.5" opacity="0.3"/>
    </pattern>
    <filter id="glow">
      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#grid)"/>

  <!-- Mosaic Avatar Block -->
  <g transform="translate({avatar_x}, {avatar_y})">
    <!-- Avatar border -->
    <rect x="-4" y="-4" width="{avatar_size + 8}" height="{avatar_size + 8}"
          fill="none" stroke="{accent}" stroke-width="2" rx="4"/>

    <!-- Mosaic grid (16x16 blocks) -->
    <g id="mosaic-grid">'''

    # Generate mosaic blocks
    block_size = avatar_size // 16
    for row in range(16):
        for col in range(16):
            # Create a pattern based on position - darker center, lighter edges
            dist_from_center = math.sqrt((col - 7.5)**2 + (row - 7.5)**2)
            intensity = max(0, 1 - dist_from_center / 10)

            # Use accent color with varying opacity
            opacity = 0.15 + intensity * 0.7
            if (row + col) % 3 == 0:
                fill = accent
            elif (row + col) % 3 == 1:
                fill = accent_dim
            else:
                fill = muted

            x = col * block_size
            y = row * block_size
            svg += f'\n      <rect x="{x}" y="{y}" width="{block_size}" height="{block_size}" fill="{fill}" opacity="{opacity:.2f}"/>'

    svg += f'''
    </g>

    <!-- Center highlight -->
    <rect x="{avatar_size//2 - 30}" y="{avatar_size//2 - 30}" width="60" height="60"
          fill="none" stroke="{accent}" stroke-width="3" rx="8" opacity="0.6"/>

    <!-- "AVATAR" label -->
    <text x="{avatar_size//2}" y="{avatar_size + 28}" text-anchor="middle"
          font-family="'JetBrains Mono', 'Fira Code', monospace" font-size="11"
          fill="{muted}" font-weight="bold">DROP AVATAR.PNG HERE</text>
  </g>

  <!-- Terminal Display Area -->
  <g transform="translate({text_x}, {text_y})">
    <!-- Terminal window frame -->
    <rect x="-10" y="-15" width="{w - text_x - 40}" height="{h - text_y - 20}"
          fill="{bg}" stroke="{grid}" stroke-width="1" rx="6"/>

    <!-- Window controls -->
    <circle cx="10" cy="0" r="6" fill="#ff5f57" opacity="0.8"/>
    <circle cx="28" cy="0" r="6" fill="#febc2e" opacity="0.8"/>
    <circle cx="46" cy="0" r="6" fill="#28ca42" opacity="0.8"/>

    <!-- Terminal content -->
    <g font-family="'JetBrains Mono', 'Fira Code', monospace" fill="{fg}">
      <!-- Prompt -->
      <text x="15" y="35" font-size="14">
        <tspan fill="{accent}">$</tspan><tspan fill="{muted}"> whoami</tspan>
      </text>
      <text x="15" y="58" font-size="14" fill="{accent}">{user['display_name']}</text>

      <!-- Name -->
      <text x="15" y="95" font-size="14">
        <tspan fill="{accent}">$</tspan><tspan fill="{muted}"> cat /etc/profile</tspan>
      </text>
      <text x="15" y="118" font-size="22" font-weight="bold" fill="{fg}">{user['full_name']}</text>

      <!-- Role -->
      <text x="15" y="155" font-size="14">
        <tspan fill="{accent}">$</tspan><tspan fill="{muted}"> echo $ROLE</tspan>
      </text>
      <text x="15" y="178" font-size="15" fill="{fg}">{user['role']}</text>

      <!-- Location -->
      <text x="15" y="215" font-size="14">
        <tspan fill="{accent}">$</tspan><tspan fill="{muted}"> echo $LOCATION</tspan>
      </text>
      <text x="15" y="238" font-size="15" fill="{fg}">📍 {user['location']}</text>

      <!-- Status line -->
      <text x="15" y="275" font-size="12" fill="{muted}">
        <tspan fill="{accent}">█</tspan> SYSTEM ONLINE  •  <tspan fill="{accent}">█</tspan> AI/RAG READY  •  <tspan fill="{accent}">█</tspan> DEPLOYMENT ACTIVE
      </text>
    </g>
  </g>

  <!-- Accent line at bottom -->
  <line x1="0" y1="{h-2}" x2="{w}" y2="{h-2}" stroke="{accent}" stroke-width="2" opacity="0.5">
    <animate attributeName="opacity" values="0.5;1;0.5" dur="3s" repeatCount="indefinite"/>
  </line>
</svg>'''

    return svg


def generate_stats_svg(config: Dict[str, Any], theme: Dict[str, str]) -> str:
    """Generate square-block bar visualization for stats."""
    stats = config["stats"]
    w, h = 480, 280

    accent = theme["accent"]
    accent_dim = theme["accent_dim"]
    bg = theme["bg"]
    fg = theme["fg"]
    muted = theme["muted"]
    grid = theme["grid"]

    stat_items = [
        ("COMMITS", stats["commits"], "📝"),
        ("PRs", stats["prs"], "🔀"),
        ("ISSUES", stats["issues"], "🐛"),
        ("STARS", stats["stars"], "⭐"),
        ("REPOS", stats["repos"], "📦"),
    ]

    max_val = max(s[1] for s in stat_items)
    bar_max_width = 280
    bar_height = 28
    spacing = 14
    start_y = 40

    svg = f'''<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">
  <rect width="{w}" height="{h}" fill="{bg}"/>

  <defs>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="{grid}" stroke-width="0.5" opacity="0.2"/>
    </pattern>
    <linearGradient id="barGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="{accent}"/>
      <stop offset="100%" stop-color="{accent_dim}"/>
    </linearGradient>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#grid)"/>

  <!-- Title -->
  <text x="{w//2}" y="24" text-anchor="middle"
        font-family="'JetBrains Mono', monospace" font-size="14" font-weight="bold" fill="{accent}">
    REPOSITORY STATISTICS
  </text>

  <!-- Stats bars -->'''

    for i, (label, value, icon) in enumerate(stat_items):
        y = start_y + i * (bar_height + spacing)
        bar_width = int((value / max_val) * bar_max_width)

        # Background track
        svg += f'''
  <rect x="60" y="{y}" width="{bar_max_width}" height="{bar_height}"
        fill="{grid}" rx="4" opacity="0.3"/>'''

        # Filled bar with square blocks
        block_count = max(1, bar_width // 12)
        for b in range(block_count):
            bx = 60 + b * 12
            opacity = 0.4 + (b / block_count) * 0.6
            svg += f'''
  <rect x="{bx}" y="{y + 2}" width="10" height="{bar_height - 4}"
        fill="url(#barGrad)" rx="2" opacity="{opacity:.2f}"/>'''

        # Value label
        svg += f'''
  <text x="{60 + bar_max_width + 15}" y="{y + bar_height//2 + 5}"
        font-family="'JetBrains Mono', monospace" font-size="13" font-weight="bold" fill="{fg}">
    {value:,}
  </text>'''

        # Label + icon
        svg += f'''
  <text x="40" y="{y + bar_height//2 + 5}" text-anchor="end"
        font-family="'JetBrains Mono', monospace" font-size="12" fill="{muted}">
    {icon} {label}
  </text>'''

    svg += '''
</svg>'''
    return svg


def generate_languages_svg(config: Dict[str, Any], theme: Dict[str, str]) -> str:
    """Generate square-grid block progress for languages."""
    languages = config["languages"]
    w, h = 480, 280

    accent = theme["accent"]
    bg = theme["bg"]
    fg = theme["fg"]
    muted = theme["muted"]
    grid = theme["grid"]

    # Calculate grid layout - 10x10 = 100 blocks total
    total_blocks = 100
    block_size = 14
    block_gap = 2
    grid_cols = 10
    grid_start_x = 60
    grid_start_y = 50

    # Assign blocks to languages based on percentage
    lang_blocks = []
    remaining = total_blocks
    for i, lang in enumerate(languages):
        if i == len(languages) - 1:
            blocks = remaining
        else:
            blocks = round(lang["percentage"] / 100 * total_blocks)
            remaining -= blocks
        lang_blocks.append((lang, blocks))

    svg = f'''<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">
  <rect width="{w}" height="{h}" fill="{bg}"/>

  <defs>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="{grid}" stroke-width="0.5" opacity="0.2"/>
    </pattern>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#grid)"/>

  <!-- Title -->
  <text x="{w//2}" y="24" text-anchor="middle"
        font-family="'JetBrains Mono', monospace" font-size="14" font-weight="bold" fill="{accent}">
    LANGUAGE BREAKDOWN
  </text>

  <!-- Language grid -->'''

    block_idx = 0
    for lang, blocks in lang_blocks:
        color = lang["color"]
        for b in range(blocks):
            if block_idx >= total_blocks:
                break
            col = block_idx % grid_cols
            row = block_idx // grid_cols
            x = grid_start_x + col * (block_size + block_gap)
            y = grid_start_y + row * (block_size + block_gap)

            # Add subtle animation delay based on position
            delay = (block_idx * 0.02) % 2

            svg += f'''
  <rect x="{x}" y="{y}" width="{block_size}" height="{block_size}"
        fill="{color}" rx="2" opacity="0.85">
    <animate attributeName="opacity" values="0.85;1;0.85" dur="2s" begin="{delay}s" repeatCount="indefinite"/>
  </rect>'''
            block_idx += 1

    # Legend
    legend_y = grid_start_y + 11 * (block_size + block_gap) + 10
    svg += f'''
  <!-- Legend -->
  <text x="{grid_start_x}" y="{legend_y}"
        font-family="'JetBrains Mono', monospace" font-size="11" font-weight="bold" fill="{muted}">
    LEGEND:
  </text>'''

    for i, (lang, blocks) in enumerate(lang_blocks):
        lx = grid_start_x + (i % 3) * 150
        ly = legend_y + 18 + (i // 3) * 20
        pct = lang["percentage"]
        color = lang["color"]

        svg += f'''
  <g transform="translate({lx}, {ly})">
    <rect x="0" y="-10" width="12" height="12" fill="{color}" rx="2"/>
    <text x="18" y="0" font-family="'JetBrains Mono', monospace" font-size="11" fill="{fg}">
      {lang['name']} <tspan fill="{muted}">{pct}%</tspan>
    </text>
  </g>'''

    svg += '''
</svg>'''
    return svg


def generate_streak_svg(config: Dict[str, Any], theme: Dict[str, str]) -> str:
    """Generate contribution heatmap grid with streak stats."""
    streak = config["streak"]
    w, h = 480, 280

    accent = theme["accent"]
    accent_dim = theme["accent_dim"]
    bg = theme["bg"]
    fg = theme["fg"]
    muted = theme["muted"]
    grid = theme["grid"]

    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    # Heatmap cell size
    cell_size = 11
    cell_gap = 2
    start_x = 60
    start_y = 50

    # Generate contribution data for each month (4-5 weeks)
    contributions = streak["contributions_by_month"]

    svg = f'''<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">
  <rect width="{w}" height="{h}" fill="{bg}"/>

  <defs>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="{grid}" stroke-width="0.5" opacity="0.2"/>
    </pattern>
    <linearGradient id="heatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="{grid}"/>
      <stop offset="25%" stop-color="#3d1a20"/>
      <stop offset="50%" stop-color="{accent_dim}"/>
      <stop offset="75%" stop-color="{accent}"/>
      <stop offset="100%" stop-color="#ff6b7a"/>
    </linearGradient>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#grid)"/>

  <!-- Title -->
  <text x="{w//2}" y="24" text-anchor="middle"
        font-family="'JetBrains Mono', monospace" font-size="14" font-weight="bold" fill="{accent}">
    CONTRIBUTION HEATMAP
  </text>

  <!-- Day labels -->'''

    for i, day in enumerate(days):
        if i % 2 == 0:  # Show every other day
            y = start_y + i * (cell_size + cell_gap) + cell_size - 1
            svg += f'''
  <text x="{start_x - 8}" y="{y}" text-anchor="end"
        font-family="'JetBrains Mono', monospace" font-size="8" fill="{muted}">
    {day[:3]}
  </text>'''

    # Month labels and heatmap cells
    for mi, month in enumerate(months):
        month_contrib = contributions.get(month, 0)
        week_count = max(1, month_contrib // 7 + 1)

        mx = start_x + mi * (7 * (cell_size + cell_gap) + 10)

        # Month label
        svg += f'''
  <text x="{mx + 3*(cell_size+cell_gap)}" y="{start_y - 6}" text-anchor="middle"
        font-family="'JetBrains Mono', monospace" font-size="9" fill="{muted}">
    {month}
  </text>'''

        # Generate cells for this month (7 rows x week_count cols)
        for wi in range(min(week_count, 5)):  # Max 5 weeks per month
            for di in range(7):
                cx = mx + wi * (cell_size + cell_gap)
                cy = start_y + di * (cell_size + cell_gap)

                # Determine intensity based on contribution distribution
                day_idx = wi * 7 + di
                if day_idx < month_contrib:
                    # Active day - varying intensity
                    intensity = min(1.0, (day_idx % 7 + 1) / 7 * 1.2)
                    if intensity < 0.3:
                        fill = grid
                    elif intensity < 0.5:
                        fill = "#3d1a20"
                    elif intensity < 0.7:
                        fill = accent_dim
                    else:
                        fill = accent
                else:
                    fill = grid
                    intensity = 0.1

                svg += f'''
  <rect x="{cx}" y="{cy}" width="{cell_size}" height="{cell_size}"
        fill="{fill}" rx="1" opacity="{0.3 + intensity * 0.7:.2f}"/>'''

    # Streak stats panel
    panel_x = 60
    panel_y = start_y + 7 * (cell_size + cell_gap) + 20
    panel_w = 360
    panel_h = 70

    svg += f'''
  <!-- Streak Stats Panel -->
  <rect x="{panel_x}" y="{panel_y}" width="{panel_w}" height="{panel_h}"
        fill="{grid}" stroke="{accent}" stroke-width="1" rx="6" opacity="0.4"/>

  <text x="{panel_x + 15}" y="{panel_y + 22}"
        font-family="'JetBrains Mono', monospace" font-size="12" font-weight="bold" fill="{accent}">
    STREAK STATISTICS
  </text>

  <g font-family="'JetBrains Mono', monospace" font-size="13" fill="{fg}">
    <text x="{panel_x + 20}" y="{panel_y + 46}">
      <tspan fill="{accent}">▓</tspan> Total: <tspan font-weight="bold">{streak['yearly_total']}</tspan>
    </text>
    <text x="{panel_x + 160}" y="{panel_y + 46}">
      <tspan fill="{accent}">▓</tspan> Current: <tspan font-weight="bold" fill="{accent}">{streak['current_streak']}</tspan> days
    </text>
    <text x="{panel_x + 300}" y="{panel_y + 46}">
      <tspan fill="{accent}">▓</tspan> Longest: <tspan font-weight="bold">{streak['longest_streak']}</tspan> days
    </text>
  </g>

  <!-- Legend -->
  <text x="{w - 100}" y="{panel_y + 15}" text-anchor="end"
        font-family="'JetBrains Mono', monospace" font-size="9" fill="{muted}">
    LESS ← MORE
  </text>
  <g transform="translate({w - 130}, {panel_y + 5})">
    <rect x="0" y="0" width="{cell_size}" height="{cell_size}" fill="{grid}" rx="1"/>
    <rect x="{cell_size+2}" y="0" width="{cell_size}" height="{cell_size}" fill="#3d1a20" rx="1"/>
    <rect x="2*{cell_size+4}" y="0" width="{cell_size}" height="{cell_size}" fill="{accent_dim}" rx="1"/>
    <rect x="3*{cell_size+6}" y="0" width="{cell_size}" height="{cell_size}" fill="{accent}" rx="1"/>
  </g>
</svg>'''
    return svg


def generate_mosaic_avatar(image_path: str, output_path: str, theme: Dict[str, str]) -> None:
    """Generate mosaic avatar from image using PIL."""
    try:
        from PIL import Image

        # Load and resize image
        img = Image.open(image_path).convert('RGB')
        size = 64  # 64x64 mosaic
        img = img.resize((size, size), Image.Resampling.LANCZOS)

        accent = theme["accent"]
        accent_dim = theme["accent_dim"]
        bg = theme["bg"]
        muted = theme["muted"]
        grid = theme["grid"]

        block_size = 4
        svg_size = size * block_size

        svg = f'''<svg width="{svg_size}" height="{svg_size}" viewBox="0 0 {svg_size} {svg_size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="{svg_size}" height="{svg_size}" fill="{bg}"/>
  <defs>
    <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M 8 0 L 0 0 0 8" fill="none" stroke="{grid}" stroke-width="0.5" opacity="0.3"/>
    </pattern>
  </defs>
  <rect width="{svg_size}" height="{svg_size}" fill="url(#grid)"/>'''

        pixels = img.load()
        for y in range(size):
            for x in range(size):
                r, g, b = pixels[x, y]
                brightness = (r + g + b) / 3 / 255

                # Map brightness to accent colors
                if brightness > 0.7:
                    fill = accent
                    opacity = 0.9
                elif brightness > 0.5:
                    fill = accent_dim
                    opacity = 0.7
                elif brightness > 0.3:
                    fill = muted
                    opacity = 0.5
                else:
                    fill = grid
                    opacity = 0.3

                bx = x * block_size
                by = y * block_size
                svg += f'\n  <rect x="{bx}" y="{by}" width="{block_size}" height="{block_size}" fill="{fill}" opacity="{opacity}"/>'

        svg += '\n</svg>'

        Path(output_path).write_text(svg, encoding="utf-8")
        print(f"✅ Mosaic avatar saved to {output_path}")

    except ImportError:
        print("⚠️ PIL not available, skipping mosaic avatar generation")
    except Exception as e:
        print(f"⚠️ Error generating mosaic avatar: {e}")


# Import Path for the function above
from pathlib import Path