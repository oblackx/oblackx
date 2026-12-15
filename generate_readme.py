#!/usr/bin/env python3
"""
GitHub Profile README Generator
Dark-mode terminal + square-mosaic / contribution-grid aesthetic
Generates README.md with dynamic SVGs from profile.config.json
"""

import json
import os
import sys
from datetime import datetime, UTC
from pathlib import Path
from typing import Dict, Any, List

# Add project root to path
sys.path.insert(0, str(Path(__file__).parent))

from svg_generators import (
    generate_hero_banner,
    generate_stats_svg,
    generate_languages_svg,
    generate_streak_svg,
    generate_mosaic_avatar
)


class ProfileGenerator:
    def __init__(self, config_path: str = "profile.config.json"):
        self.config_path = Path(config_path)
        self.config = self.load_config()
        self.theme = self.config["theme"]["dark"]
        self.light_theme = self.config["theme"]["light"]

    def load_config(self) -> Dict[str, Any]:
        with open(self.config_path, "r", encoding="utf-8") as f:
            return json.load(f)

    def generate_about_section(self) -> str:
        """Generate git log --graph style about section."""
        lines = [
            "## `git log --oneline --graph --all`",
            "",
            "```",
            "*   a1b2c3d (HEAD -> main) Enrolled in 3rd Year Computer Engineering at EMSI Marrakech",
            "|\\",
            "| * e4f5g6h Completed DUT in Computer Engineering (2-year diploma)",
            "|/",
            "*   i7j8k9l Started building Agentic RAG systems with LangGraph & pgvector",
            "|\\",
            "| * m0n1o2p Released signature-electronique: PKI-based digital signature desktop app (JavaFX)",
            "|/",
            "*   q3r4s5t Launched docucraft-ai: AI-powered CLI README generator with local LLMs",
            "|\\",
            "| * u6v7w8x Deepening expertise in Multi-Agent Orchestration & Desktop Automation",
            "|/",
            "```",
            ""
        ]
        return "\n".join(lines)

    def generate_stack_section(self) -> str:
        """Generate ls ./stack style tech stack section."""
        stack = self.config["stack"]
        lines = [
            "## `ls -la ./stack/`",
            "",
            "```",
            "drwxr-xr-x  6 user  staff   192B Languages/",
            "drwxr-xr-x  5 user  staff   160B Frameworks/",
            "drwxr-xr-x  4 user  staff   128B Data_AI/",
            "drwxr-xr-x  5 user  staff   160B DevOps_Tools/",
            "",
            "./Languages/:",
            "  ████████████████████████████████ Python",
            "  ████████████████████████████████ PHP",
            "  ████████████████████████████████ Java",
            "  ████████████████████████████████ JavaScript",
            "  ████████████████████████████████ TypeScript",
            "  ████████████████████████████████ SQL",
            "",
            "./Frameworks/:",
            "  ████████████████████████████████ Laravel",
            "  ████████████████████████████████ FastAPI",
            "  ████████████████████████████████ LangChain",
            "  ████████████████████████████████ LangGraph",
            "  ████████████████████████████████ JavaFX",
            "",
            "./Data_AI/:",
            "  ████████████████████████████████ PostgreSQL",
            "  ████████████████████████████████ pgvector",
            "  ████████████████████████████████ Redis",
            "  ████████████████████████████████ ChromaDB",
            "",
            "./DevOps_Tools/:",
            "  ████████████████████████████████ Docker",
            "  ████████████████████████████████ Linux",
            "  ████████████████████████████████ Git",
            "  ████████████████████████████████ GitHub Actions",
            "  ████████████████████████████████ VS Code",
            "```",
            ""
        ]
        return "\n".join(lines)

    def generate_projects_section(self) -> str:
        """Generate gh repo list --pinned style projects section."""
        projects = self.config["projects"]
        lines = [
            "## `gh repo list --pinned --json name,description,stargazerCount,primaryLanguage`",
            "",
            "```",
        ]

        for p in projects:
            tags_str = " ".join(f"[{t}]" for t in p["tags"])
            lines.extend([
                f"▓▓▓ {p['name']}",
                f"    {p['description']}",
                f"    {tags_str}",
                f"    ⭐ {p['stars']}  🔗 {p['url']}",
                ""
            ])

        lines.append("```")
        lines.append("")
        return "\n".join(lines)

    def generate_footer(self) -> str:
        """Generate footer with social links."""
        user = self.config["user"]
        lines = [
            "---",
            "",
            "## `./connect.sh`",
            "",
            "```bash",
            f"$ gh api users/{user['github_username']} --jq '.html_url'",
            f"# https://github.com/{user['github_username']}",
            "",
            f"$ gh api users/{user['github_username']} --jq '.email'",
            f"# {user['email']}",
            "",
            f"$ open https://linkedin.com/in/{user['linkedin']}",
            f"# https://linkedin.com/in/{user['linkedin']}",
            "",
            "$ git push origin main",
            "```",
            "",
            "<div align=\"center\">",
            "",
            f"  <a href=\"https://github.com/{user['github_username']}\" target=\"_blank\">",
            "    <img src=\"https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white\" alt=\"GitHub\" />",
            "  </a>",
            "",
            f"  <a href=\"https://linkedin.com/in/{user['linkedin']}\" target=\"_blank\">",
            "    <img src=\"https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white\" alt=\"LinkedIn\" />",
            "  </a>",
            "",
            f"  <a href=\"mailto:{user['email']}\" target=\"_blank\">",
            "    <img src=\"https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white\" alt=\"Email\" />",
            "  </a>",
            "",
            "</div>",
            "",
            "<br>",
            "",
            "<p align=\"center\">",
            "  <sub>Built with <3 by <a href=\"https://github.com/oblackx\">Mohammed Amine ELBOUHALI</a> • Auto-updated daily via GitHub Actions • Last refresh: {date}</sub>",
            "</p>",
            "",
            "<p align=\"center\">",
            "  <img src=\"https://capsule-render.vercel.app/api?type=waving&color=gradient&height=65&section=footer\"/>",
            "</p>",
            ""
        ]
        return "\n".join(lines).format(date=datetime.now(UTC).strftime("%Y-%m-%d"))

    def generate_readme(self) -> str:
        """Generate the complete README.md content."""
        user = self.config["user"]

        # Generate SVGs
        hero_svg = generate_hero_banner(self.config, self.theme)
        stats_svg = generate_stats_svg(self.config, self.theme)
        languages_svg = generate_languages_svg(self.config, self.theme)
        streak_svg = generate_streak_svg(self.config, self.theme)

        # Save SVGs
        Path("assets").mkdir(exist_ok=True)
        Path("assets/hero-banner.svg").write_text(hero_svg, encoding="utf-8")
        Path("assets/stats.svg").write_text(stats_svg, encoding="utf-8")
        Path("assets/languages.svg").write_text(languages_svg, encoding="utf-8")
        Path("assets/streak.svg").write_text(streak_svg, encoding="utf-8")

        # Generate mosaic avatar if avatar exists
        avatar_path = Path(user.get("avatar_path", "avatar.png"))
        if avatar_path.exists():
            generate_mosaic_avatar(str(avatar_path), "assets/mosaic-avatar.svg", self.theme)

        sections = [
            # Hero Banner
            f'<p align="center">\n  <img src="./assets/hero-banner.svg" alt="{user["display_name"]} Banner" width="100%"/>\n</p>',
            "",
            # About Section
            self.generate_about_section(),
            # Stack Section
            self.generate_stack_section(),
            # Stats & Languages
            "## `gh api user --jq '.contributions'`",
            "",
            '<table width="100%">',
            "  <tr>",
            '    <td width="50%">',
            '      <h3 align="center"><strong>Repository Stats</strong></h3>',
            '      <p align="center">',
            '        <img src="./assets/stats.svg" alt="Repository Stats" />',
            "      </p>",
            "    </td>",
            '    <td width="50%">',
            '      <h3 align="center"><strong>Top Languages</strong></h3>',
            '      <p align="center">',
            '        <img src="./assets/languages.svg" alt="Top Languages" />',
            "      </p>",
            "    </td>",
            "  </tr>",
            "  <tr>",
            '    <td width="50%">',
            '      <h3 align="center"><strong>Contribution Streak</strong></h3>',
            '      <p align="center">',
            '        <img src="./assets/streak.svg" alt="Contribution Streak" />',
            "      </p>",
            "    </td>",
            '    <td width="50%">',
            '      <h3 align="center"><strong>Yearly Activity</strong></h3>',
            '      <p align="center">',
            '        <img src="https://github-readme-activity-graph.vercel.app/graph?username=oblackx&theme=github-dark&hide_border=true&area=true&bg_color=0d1117&color=ff2a4b&line=ff2a4b&point=ffffff" alt="Activity Graph" width="470" />',
            "      </p>",
            "    </td>",
            "  </tr>",
            "</table>",
            "",
            # Projects Section
            self.generate_projects_section(),
            # Footer
            self.generate_footer()
        ]

        return "\n".join(sections)

    def run(self):
        """Run the generator and write README.md."""
        readme_content = self.generate_readme()
        Path("README.md").write_text(readme_content, encoding="utf-8")
        print("[OK] README.md generated successfully!")
        print("[DIR] SVGs saved to ./assets/")
        if Path(self.config["user"].get("avatar_path", "avatar.png")).exists():
            print("[ART] Mosaic avatar generated!")


if __name__ == "__main__":
    generator = ProfileGenerator()
    generator.run()