# Design Second Brain — Task Runner

# First-time setup: install deps, install skill, configure agent
setup:
    chmod +x setup.sh && ./setup.sh

# Install dependencies for all buildable packages
install:
    cd storybook && npm install
    cd showcase && npm install

# Run wireframe Storybook (port 6007)
storybook:
    cd storybook && npm run storybook

# Build Storybook static site
storybook-build:
    cd storybook && npm run build-storybook

# Run showcase dev server
showcase-dev:
    cd showcase && npm run dev

# Generate showcase preamble from upstream pipeline artifacts
# Usage: just showcase-context VaultNotifications
showcase-context SLUG:
    node scripts/build-showcase-context.js --slug {{SLUG}}

# Build showcase to single-file HTML and copy to output archive
showcase-build:
    cd showcase && npm run build
    cp showcase/dist/*.html "output/PROCESS ARTIFACTS/08.showcases/"

# Preview built showcase
showcase-preview:
    cd showcase && npm run preview

# Build default deliverables hub (Feature Brief + Showcase + Alternatives)
# Feature Brief tab included automatically if *<Slug>*-FeatureBrief.md exists in 07.briefs/
# Usage: just showcase-hub VaultTPM
#        just showcase-hub VaultTPM 111    (with seq prefix)
showcase-hub SLUG SEQ='':
    node scripts/build-showcase-hub.js --slug {{SLUG}} {{if SEQ != '' { '--seq ' + SEQ } else { '' }}}

# Build deliverables HTML (reads 07.briefs markdown → output/015…-Deliverables.html)
deliverables-build:
    node scripts/build-deliverables.js

# Export Figma Make Brief as plain .txt (opt-in)
figma-brief:
    node scripts/build-deliverables.js --with-figma-brief

# Build alternatives one-pager (reads 05.solutions → output/016…-Alternatives.html)
alternatives-build:
    node scripts/build-alternatives.js

# Build everything
build: storybook-build showcase-build deliverables-build alternatives-build

# Clean build artifacts
clean:
    rm -rf storybook/storybook-static showcase/dist

# Export a clean pipeline zip — engine only, no run artifacts, no node_modules
# Output: designer-day-zero-YYYY-MM-DD.zip in the project root
# What's included: docs, skills, templates, plugins, generic scripts, showcase src, storybook config/tokens/WireframeChrome, context examples, output folder READMEs
# What's excluded: output artifacts, per-product scripts/configs/stories, node_modules, dist, storybook-static
export:
    #!/usr/bin/env bash
    set -e
    DATE=$(date +%Y-%m-%d)
    OUT="designer-day-zero-$DATE.zip"
    rm -f "$OUT"
    zip -r "$OUT" \
      CLAUDE.md AGENTS.md RUN.md PROCESS.md QUICKSTART.md README.md STATUS.md justfile setup.sh \
      skills/ templates/ plugins/ \
      context/vault.md context/vault-surfaces.md context/radar_context.md context/radar-self-managed-surfaces.md \
      scripts/build-alternatives.js \
      scripts/build-alts-showcase.js \
      scripts/build-showcase-hub.js \
      scripts/build-showcase-context.js \
      scripts/build-deliverables-day012.js \
      scripts/build-deliverables.js \
      scripts/deliverables-runtime.js \
      showcase/src/ \
      showcase/package.json showcase/package-lock.json \
      showcase/tsconfig.json showcase/vite.config.ts showcase/index.html \
      storybook/.storybook/ \
      storybook/package.json storybook/package-lock.json \
      storybook/tokens/ \
      storybook/stories/wireframes/WireframeChrome.tsx \
      -x "*.DS_Store"
    find "output/PROCESS ARTIFACTS" -name "README.md" -exec zip "$OUT" {} \;
    echo "✓ $OUT"

# Reset output — remove all pipeline artifacts but keep folder READMEs and WireframeChrome.tsx
reset:
    find "output/PROCESS ARTIFACTS/00.notes" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/01.prd" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/02.research" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/03.synthesis" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/04.strategy" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/05.solutions" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/06.pdrs" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/07.briefs" -type f ! -name 'README.md' -delete
    find "output/PROCESS ARTIFACTS/08.showcases" -type f ! -name 'README.md' -delete
    find storybook/stories/wireframes -type f ! -name 'WireframeChrome.tsx' -delete
    rm -f output/015.*.VaultOnboarding-Deliverables.html
    rm -f output/016.*.VaultOnboarding-Alternatives.html
    @echo "Output cleared. READMEs and WireframeChrome.tsx preserved."
