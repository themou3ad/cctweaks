# ccTweaks

Customization toolkit for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Status line stats, skins, notification sounds, session analytics, and more.

Zero dependencies. Pure Node.js.

## Install

Not published on npm: install from a clone of this repository. Full guide, in
French: [INSTALL.md](INSTALL.md).

```bash
git clone https://github.com/themou3ad/cctweaks.git
cd cctweaks
npm install -g .
ccTweaks setup
```

## Quick Start

```bash
# Configure your CLI to use ccTweaks
ccTweaks setup

# Pick a skin
ccTweaks skin list
ccTweaks skin apply neon

# Enable notification sounds
ccTweaks sound on

# Restart your session — done.
```

## Status Line

ccTweaks displays real-time session stats below the input bar:

```
Opus 4.6 │ 📁 my-app │ ⎇ main │ ████░░░░░░ 42% (96K/200K) │ $0.34 │ 12m 30s │ 84Kin/12Kout │ 8 turns
```

### Stats displayed

| Stat | Description |
|------|-------------|
| Model | Current model name |
| Folder | Name of the current directory |
| Branch | Current git branch (short commit id when detached; hidden outside a repository), read from `.git/HEAD` without running git |
| Context | Visual bar + percentage + exact tokens used/total; the percentage counts the auto-compact buffer (`autoCompactBufferPct`) as used |
| Cost | Session cost in USD, as estimated by Claude Code from token prices (not your actual bill on a subscription) |
| Duration | Time since session start |
| Tokens | Input/output token breakdown |
| Turns | Prompts sent in the session (tool results and notices Claude Code injects are not counted) |
| Rate limit | Warning when API rate limit > 80% |
| Monitor | Warning when context exceeds threshold |

Configure which stats to show:

```bash
ccTweaks config set stats '["model","context","cost","duration"]'
```

## Skins

Four built-in skins, plus your own (see below):

**default** — Colorful with visual progress bar
```
Opus 4.6 │ ████░░░░░░ 42% (96K/200K) │ $0.34 │ 12m 30s │ 84Kin/12Kout │ 8 turns
```

**minimal** — Compact, dimmed
```
opus4.6 · ctx:42% · $0.34 · 12m 30s · 8t
```

**neon** — Vibrant with emojis
```
▐ ✦ Opus 4.6 ┃ ●●●●○○○○○○ 42% 96K/200K ┃ 💰 $0.34 ┃ ⏱ 12m 30s ┃ 84K↑ 12K↓ ┃ ↻ 8 ▌
```

**powerline** — Powerline-style segments (requires Nerd Font)
```
 Opus 4.6  42% 96K/200K  $0.34  12m 30s  84K↑12K↓  8t 
```

### Skin commands

```bash
ccTweaks skin list              # Preview all skins
ccTweaks skin apply <name>      # Set active skin
ccTweaks skin create <name>     # Create a custom skin in ~/.config/ccTweaks/skins/<name>.json
ccTweaks skin export <name>     # Print a skin as JSON
ccTweaks skin import <file>     # Import a JSON skin
```

A custom skin is the default skin with its own `separator` (the only field a
JSON skin carries). Skin names are letters, digits, `-` and `_` only.

## Sounds

Notification sounds via hooks. Plays macOS system sounds when:

| Event | Trigger | Default sound |
|-------|---------|---------------|
| Task complete | A task finishes | Ping |
| Question | A question is asked | Glass |
| Notification | A notification fires | Bottle |

```bash
ccTweaks sound on                      # Enable all sounds
ccTweaks sound off                     # Disable
ccTweaks sound set task-complete Hero  # Change sound
ccTweaks sound test                    # Preview all sounds
ccTweaks sound list                    # List available sounds
```

## Analytics

Session history and usage across all your projects, read from the transcripts
Claude Code keeps in `~/.claude/projects/`. Transcripts hold tokens, not cost:
the cost is only known live, in the status line.

```bash
ccTweaks analytics history    # Tokens per day (last 7 days) and totals
ccTweaks analytics projects   # Tokens by project (also: analytics cost)
ccTweaks analytics session    # Recent sessions
```

## Context Monitor

Automatic warnings in the status line when context usage exceeds thresholds:

- **70%** — yellow warning
- **85%** — red alert suggesting `/compact`

```bash
ccTweaks config set monitor.warnAt 60
ccTweaks config set monitor.criticalAt 80
```

## MOTD

Custom message displayed at the start of each session.

```bash
ccTweaks motd set "Good {{day}}! Working on {{project}}"
ccTweaks motd show
ccTweaks motd clear
```

Available variables: `{{date}}`, `{{time}}`, `{{day}}`, `{{project}}`, `{{model}}`, `{{version}}`

## Export

Export session data for external analysis.

```bash
ccTweaks export json    # Full session data as JSON
ccTweaks export csv     # Session history as CSV
```

## Configuration

Config file: `~/.config/ccTweaks/config.json`

```bash
ccTweaks config get              # Show full config
ccTweaks config get skin         # Get specific key
ccTweaks config set skin neon    # Set value
ccTweaks config reset            # Reset to defaults
ccTweaks config path             # Show config file path
```

### Default config

```json
{
  "skin": "default",
  "stats": ["model", "folder", "branch", "context", "cost", "duration", "tokens", "turns", "rateLimit"],
  "sounds": {
    "enabled": false,
    "events": {
      "task-complete": "Ping",
      "question": "Glass",
      "notification": "Bottle"
    },
    "volume": 0.3
  },
  "monitor": { "warnAt": 70, "criticalAt": 85 },
  "motd": { "enabled": false, "template": "" }
}
```

## Safety

- ccTweaks only edits Claude Code's `settings.json` for `setup`, `sound on|off`
  and `motd set|clear`. Every other key is kept, the previous file is saved as
  `settings.json.cctweaks-backup`, and an unreadable or invalid file is never
  overwritten: the command stops and says why.
- `setup --project` does not chain a project's existing status line (it may
  come from a repository you just cloned): use `--force` to replace it.
- No network access. The status line and the hooks never break Claude Code:
  on any error they print nothing.

## Requirements

- Node.js >= 18
- macOS for sounds (uses `afplay`), Linux supported via `paplay`/`aplay`
- Nerd Font for powerline skin

## License

MIT
