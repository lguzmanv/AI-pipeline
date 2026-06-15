#!/usr/bin/env bash
set -euo pipefail

cat << 'ART'

  _   ___  __  __استر   _
 | | | \ \/ / |  \/  | __ _ ___| |_ ___ _ __ ___| | __ _ ___ ___
 | | | |\  /  | |\/| |/ _` / __| __/ _ \ '__/ __| |/ _` / __/ __|
 | |_| |/  \  | |  | | (_| \__ \ ||  __/ | | (__| | (_| \__ \__ \
  \___//_/\_\ |_|  |_|\__,_|___/\__\___|_|  \___|_|\__,_|___/___/

  Design Second Brain — PRDs and research in, design artifacts out.

ART

echo "Setting up Design Second Brain..."
echo ""

# 1. Install npm dependencies
echo "Installing npm dependencies..."
cd "$(dirname "$0")"
(cd storybook && npm install)
(cd showcase && npm install)
echo "✓ Dependencies installed"
echo ""

# 2. Install the hashi-designer skill for Claude Code
#
# Only hashi-designer is installed globally - it uses the @hashi-designer shorthand syntax.
# All other skills (design-quality-assessment, content-design, solution-generation, etc.)
# are loaded by path reference from AGENTS.md and live in skills/ within this workspace.
# They don't need a global install step.
SKILL_SOURCE="skills/hashi-designer"
CLAUDE_SKILL_DIR="$HOME/.claude/skills/hashi-designer"

if [ -d "$HOME/.claude" ]; then
    echo "Installing hashi-designer skill for Claude Code..."
    rm -rf "$CLAUDE_SKILL_DIR"
    mkdir -p "$CLAUDE_SKILL_DIR"
    cp -r "$SKILL_SOURCE"/* "$CLAUDE_SKILL_DIR"/
    echo "✓ Skill installed to $CLAUDE_SKILL_DIR"
else
    echo "⏭ Claude Code not detected, skipping Claude Code skill install"
fi
echo ""

# 3. Install the hashi-designer skill for OpenCode
OPENCODE_SKILL_DIR=".opencode/skills/hashi-designer"
OPENCODE_AGENT_DIR=".opencode/agents"

echo "Installing hashi-designer skill for OpenCode..."
mkdir -p "$OPENCODE_SKILL_DIR"
mkdir -p "$OPENCODE_AGENT_DIR"
cp -r "$SKILL_SOURCE"/* "$OPENCODE_SKILL_DIR"/
cp "$SKILL_SOURCE/agent.md" "$OPENCODE_AGENT_DIR/hashi-designer.md"
echo "✓ Skill installed to $OPENCODE_SKILL_DIR"
echo "✓ Agent config installed to $OPENCODE_AGENT_DIR/hashi-designer.md"
echo ""

# 4. Install sound plugin for OpenCode (Glass on completion, Pop on subagent)
OPENCODE_CONFIG_DIR="$HOME/.config/opencode"
OPENCODE_PLUGINS_DIR="$OPENCODE_CONFIG_DIR/plugins"

echo "Installing OpenCode sound plugin..."
mkdir -p "$OPENCODE_PLUGINS_DIR"
cp plugins/sound.js "$OPENCODE_PLUGINS_DIR/sound.js"

if [ ! -f "$OPENCODE_CONFIG_DIR/package.json" ]; then
    echo '{ "dependencies": { "@opencode-ai/plugin": "1.2.15" } }' > "$OPENCODE_CONFIG_DIR/package.json"
fi
(cd "$OPENCODE_CONFIG_DIR" && npm install --silent 2>/dev/null || bun install --silent 2>/dev/null || true)
echo "✓ Sound plugin installed (Glass = main completion, Pop = subagent)"
echo ""

# 5. Verify
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Open this folder in Claude Code, OpenCode, Cursor, or your agent of choice"
echo "  2. The agent reads CLAUDE.md (Claude Code) or point it at AGENTS.md (any tool)"
echo "  3. Paste a PRD or research transcript to get started"
echo ""
echo "Try these commands:"
echo "  just storybook        # Launch Storybook wireframe preview (port 6007)"
echo "  just showcase-dev     # Launch showcase dev server"
echo "  just showcase-build   # Build single-file HTML"
