(function () {

  // ── Sync nav-brand width with sidenav width ───────────────────────────
  (function () {
    var brand    = document.querySelector('.nav-brand');
    var sidnavs  = document.querySelectorAll('.brief-sidenav');
    if (!brand || !sidnavs.length) return;
    var brandW   = Math.ceil(brand.getBoundingClientRect().width);
    var maxW     = Math.max(brandW, 196);
    brand.style.width    = maxW + 'px';
    brand.style.minWidth = maxW + 'px';
    Array.prototype.forEach.call(sidnavs, function (sn) { sn.style.width = maxW + 'px'; });
  }());

  // ── Tab switching ──────────────────────────────────────────────────────
  document.querySelectorAll('.nav-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var id = tab.getAttribute('data-panel');
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
      document.querySelectorAll('.nav-tab').forEach(function (t) { t.classList.remove('active'); });
      document.getElementById(id).classList.add('active');
      tab.classList.add('active');
    });
  });

  // ── Markdown renderer ──────────────────────────────────────────────────

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function inlineRender(s) {
    s = esc(s);
    s = s.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, text, href) {
      var isExternal = href.indexOf('http://') === 0 || href.indexOf('https://') === 0;
      if (isExternal) return '<a href="' + href + '" target="_blank">' + text + '</a>';
      // Resolve path relative to 07.briefs/, then normalize away any .. segments
      var parts = ('PROCESS ARTIFACTS/07.briefs/' + href).split('/');
      var resolved = [];
      for (var i = 0; i < parts.length; i++) {
        if (parts[i] === '..') { resolved.pop(); }
        else if (parts[i] !== '.') { resolved.push(parts[i]); }
      }
      var finalHref = resolved.join('/').replace(/ /g, '%20');
      return '<a href="' + finalHref + '" target="_blank">' + text + '</a>';
    });
    return s;
  }

  function renderMarkdown(raw) {
    var codeBlocks  = [];
    var inlineCodes = [];

    // Protect fenced code blocks
    var md = raw.replace(/```([^\n]*)\n([\s\S]*?)```/g, function (_, lang, code) {
      var idx = codeBlocks.length;
      codeBlocks.push('<pre><code>' + esc(code.replace(/\n$/, '')) + '</code></pre>');
      return '\x00CB' + idx + '\x00';
    });

    // Protect inline code
    md = md.replace(/`([^`\n]+)`/g, function (_, code) {
      var idx = inlineCodes.length;
      inlineCodes.push('<code>' + esc(code) + '</code>');
      return '\x00IC' + idx + '\x00';
    });

    var lines = md.split('\n');
    var out   = '';
    var i     = 0;
    var len   = lines.length;

    function parseRow(line) {
      return line.split('|').slice(1, -1).map(function (c) { return c.trim(); });
    }

    while (i < len) {
      var line    = lines[i];
      var trimmed = line.trim();

      // Heading
      var hm = trimmed.match(/^(#{1,4}) (.+)$/);
      if (hm) {
        var lvl = hm[1].length;
        out += '<h' + lvl + '>' + inlineRender(hm[2]) + '</h' + lvl + '>\n';
        i++; continue;
      }

      // HR
      if (trimmed.match(/^-{3,}$/) || trimmed.match(/^\*{3,}$/) || trimmed.match(/^_{3,}$/)) {
        out += '<hr>\n';
        i++; continue;
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        var qLines = [];
        while (i < len && lines[i].trim().startsWith('> ')) {
          qLines.push(lines[i].trim().slice(2));
          i++;
        }
        out += '<blockquote><p>' + qLines.map(inlineRender).join('<br>') + '</p></blockquote>\n';
        continue;
      }

      // Table
      if (trimmed.includes('|') && i + 1 < len && lines[i + 1].trim().match(/^\|?[-: |]+\|/)) {
        var headers = parseRow(trimmed);
        i += 2;
        var rows = [];
        while (i < len && lines[i].trim().includes('|') && !lines[i].trim().match(/^#{1,4} /)) {
          rows.push(parseRow(lines[i].trim()));
          i++;
        }
        out += '<table>\n<thead><tr>';
        out += headers.map(function (h) { return '<th>' + inlineRender(h) + '</th>'; }).join('');
        out += '</tr></thead>\n';
        if (rows.length) {
          out += '<tbody>';
          rows.forEach(function (r) {
            out += '<tr>' + r.map(function (c) { return '<td>' + inlineRender(c) + '</td>'; }).join('') + '</tr>\n';
          });
          out += '</tbody>';
        }
        out += '</table>\n';
        continue;
      }

      // Unordered list (2 levels)
      if (trimmed.match(/^[-*] /) && !line.match(/^  [-*] /)) {
        out += '<ul>\n';
        while (i < len) {
          var l  = lines[i];
          var lt = l.trim();
          if (!lt.match(/^[-*] /) || l.match(/^  [-*] /)) break;
          out += '<li>' + inlineRender(lt.slice(2));
          if (i + 1 < len && lines[i + 1].match(/^  [-*] /)) {
            out += '\n<ul>\n';
            i++;
            while (i < len && lines[i].match(/^  [-*] /)) {
              out += '<li>' + inlineRender(lines[i].trim().slice(2)) + '</li>\n';
              i++;
            }
            out += '</ul>';
          }
          out += '</li>\n';
          i++;
        }
        out += '</ul>\n';
        continue;
      }

      // Ordered list
      if (trimmed.match(/^\d+\. /)) {
        out += '<ol>\n';
        while (i < len && lines[i].trim().match(/^\d+\. /)) {
          out += '<li>' + inlineRender(lines[i].trim().replace(/^\d+\. /, '')) + '</li>\n';
          i++;
        }
        out += '</ol>\n';
        continue;
      }

      // Empty line
      if (trimmed === '') { i++; continue; }

      // Paragraph
      var pLines = [];
      while (i < len) {
        var pl  = lines[i];
        var plt = pl.trim();
        if (plt === '') break;
        if (plt.match(/^#{1,4} /)) break;
        if (plt.match(/^-{3,}$/) || plt.match(/^\*{3,}$/) || plt.match(/^_{3,}$/)) break;
        if (plt.startsWith('> ')) break;
        if (plt.includes('|') && i + 1 < len && lines[i + 1].trim().match(/^\|?[-: |]+\|/)) break;
        if (plt.match(/^[-*] /) && !pl.match(/^  [-*] /)) break;
        if (plt.match(/^\d+\. /)) break;
        pLines.push(inlineRender(plt));
        i++;
      }
      if (pLines.length) out += '<p>' + pLines.join('<br>') + '</p>\n';
    }

    // Restore protected blocks
    out = out.replace(/\x00CB(\d+)\x00/g,  function (_, n) { return codeBlocks[parseInt(n)];  });
    out = out.replace(/\x00IC(\d+)\x00/g,  function (_, n) { return inlineCodes[parseInt(n)]; });

    return out;
  }

  // ── Card splitter ─────────────────────────────────────────────────────────
  // Splits rendered HTML at <h2> boundaries into individual section cards.
  // The intro block (before the first <h2>) becomes a masthead.
  // Sections containing <h3> tags get their sub-sections wrapped as feature blocks.

  function splitIntoCards(html) {
    // Clean up file-prefixed h1 (e.g. "011.26.03.22.VaultOnboarding-FeatureBrief" → "Feature Brief")
    html = html.replace(/<h1>[^<]*-([A-Za-z]+)<\/h1>/, function (_, name) {
      return '<h1>' + name.replace(/([A-Z])/g, ' $1').trim() + '</h1>';
    });

    var sections = html.split(/(?=<h2>)/);
    var result = '';

    sections.forEach(function (section, i) {
      if (!section.trim()) return;

      if (i === 0) {
        result += '<div class="brief-masthead">' + section + '</div>';
        return;
      }

      if (section.includes('<h3>')) {
        var h3parts     = section.split(/(?=<h3>)/);
        var sectionHead = h3parts[0];
        var subParts    = h3parts.slice(1);
        result += '<div class="brief-section-card">' + sectionHead;
        if (subParts.length) {
          result += '<div class="feature-list">';
          subParts.forEach(function (f) {
            result += '<div class="feature-block">' + f + '</div>';
          });
          result += '</div>';
        }
        result += '</div>';
        return;
      }

      result += '<div class="brief-section-card">' + section + '</div>';
    });

    return result;
  }

  // ── Render all briefs ────────────────────────────────────────────────────
  [
    { src: 'md-feature-brief',       target: 'feature-brief-body'       },
    { src: 'md-research-plan',       target: 'research-plan-body'       },
    { src: 'md-content-assessment',  target: 'content-assessment-body'  },
    { src: 'md-design-assessment',   target: 'design-assessment-body'   },
    { src: 'md-design-principles',   target: 'design-principles-body'   },
  ].forEach(function (p) {
    var srcEl    = document.getElementById(p.src);
    var targetEl = document.getElementById(p.target);
    if (!srcEl || !targetEl) return;
    targetEl.innerHTML = splitIntoCards(renderMarkdown(srcEl.textContent.trim()));
  });

  // ── Feature Brief left nav ────────────────────────────────────────────────
  (function () {
    var bodyEl = document.getElementById('feature-brief-body');
    var navEl  = document.getElementById('brief-sidenav');
    if (!bodyEl || !navEl) return;

    var cards    = Array.prototype.slice.call(bodyEl.querySelectorAll('.brief-section-card'));
    var navItems = [];

    cards.forEach(function (card, i) {
      var h2 = card.querySelector('h2');
      if (!h2) return;
      card.id = 'brief-s' + i;

      var btn = document.createElement('button');
      btn.className    = 'brief-nav-item';
      btn.textContent  = h2.textContent.replace(/^\d+\.\s*/, '');
      btn.addEventListener('click', function () {
        card.scrollIntoView({ block: 'start' });
      });
      navEl.appendChild(btn);
      navItems.push({ btn: btn, card: card });
    });

    if (!navItems.length) return;

    function updateActive() {
      var threshold = 100;
      var active    = navItems[0];
      navItems.forEach(function (ni) {
        if (ni.card.getBoundingClientRect().top <= threshold) active = ni;
      });
      navItems.forEach(function (ni) {
        ni.btn.classList.toggle('active', ni === active);
      });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }());

  // ── How This Works left nav ───────────────────────────────────────────────
  (function () {
    var navEl = document.getElementById('htw-sidenav');
    if (!navEl) return;

    var sections  = Array.prototype.slice.call(document.querySelectorAll('[data-htw-section]'));
    var navItems  = [];

    sections.forEach(function (section, i) {
      var label = section.getAttribute('data-htw-section');
      var btn = document.createElement('button');
      btn.className   = 'brief-nav-item';
      btn.textContent = label;
      btn.addEventListener('click', function () {
        section.scrollIntoView({ block: 'start' });
      });
      navEl.appendChild(btn);
      navItems.push({ btn: btn, section: section });
    });

    if (!navItems.length) return;

    function updateActive() {
      var threshold = 100;
      var active    = navItems[0];
      navItems.forEach(function (ni) {
        if (ni.section.getBoundingClientRect().top <= threshold) active = ni;
      });
      navItems.forEach(function (ni) {
        ni.btn.classList.toggle('active', ni === active);
      });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }());

}());
