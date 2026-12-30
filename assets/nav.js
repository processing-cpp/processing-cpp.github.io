(function() {
  // Prevent dark mode flash -- apply class before first paint
  try {
    if (localStorage.getItem('darkMode') === '1') document.documentElement.classList.add('dark-pre');
  } catch(e) {}
  const SITE = 'https://processing-cpp.github.io';
  const path = window.location.pathname;
  const parts = path.replace(/\/$/, '').split('/').filter(Boolean);
  const isRoot = parts.length === 0 || (parts.length === 1 && parts[0] === 'index.html');
  // Depth = number of directory levels below site root. A trailing
  // "index.html" or "<file>.html" segment doesn't count as a directory level.
  const hasTrailingFile = parts.length > 0 && parts[parts.length - 1].endsWith('.html');
  const depth = isRoot ? 0 : (hasTrailingFile ? parts.length - 1 : parts.length);
  const prefix = depth === 0 ? '/' : '../'.repeat(depth);

  function isActive(name) { return path.includes('/' + name); }

  function link(href, label, style, activeKey) {
    const active = isActive(activeKey || href) ? ' class="active"' : '';
    const s = style ? ` style="${style}"` : '';
    return `<a href="${prefix}${href}"${active}${s}>${label}</a>`;
  }

/*modes-start*/
  const MODES_CURRENT = 'cpp';
  const MODES_LIST = [
    ['cpp', 'C++', 'https://processing-cpp.github.io', '#e8b400', 'cpp-logo.png'],
    ['rust', 'Rust', 'https://processing-rust.github.io', '#ce422b', 'rust-logo.png'],
    ['lua', 'Lua', 'https://processing-lua.github.io', '#2c6bd6', 'lua-logo.png'],
    ['scheme', 'Scheme', 'https://processing-scheme.github.io', '#8a4fd1', 'scheme-logo.png']
  ];
  const modeBar = '<div class="mode-bar">' + MODES_LIST.map(function (m) {
    return '<a href="' + m[2] + '/" class="nav-logo mode-tab' + (m[0] === MODES_CURRENT ? ' current' : '') + '" style="--mc:' + m[3] + '">' +
      '<img src="' + m[2] + '/assets/' + m[4] + '" alt="Processing for ' + m[1] + '">' +
      '<div class="nav-title"><span class="nav-title-top">Processing</span>' +
      '<span class="nav-title-bottom" style="color:' + m[3] + '">' + m[1] + '</span></div></a>';
  }).join('') + '</div>';
  if (!document.getElementById('mode-bar-style')) {
    const ms = document.createElement('style');
    ms.id = 'mode-bar-style';
    ms.textContent =
      '.mode-bar{display:flex;align-items:center;gap:1.25rem;margin-right:auto;min-width:0;}' +
      '.mode-bar .nav-logo{margin:0 !important;text-decoration:none;padding-bottom:3px;border-bottom:3px solid transparent;}' +
      '.mode-bar .nav-logo.current{border-bottom-color:var(--mc);}' +
      '.mode-bar .nav-logo:hover{border-bottom-color:var(--mc);}' +
      '#site-nav .mode-bar .nav-logo .nav-title-top{color:#003f6b !important;}' +
      '#site-nav .mode-bar .nav-logo .nav-title-bottom{color:var(--mc) !important;}' +
      'body.dark-mode #site-nav .mode-bar .nav-logo .nav-title-top{color:#cdd6f4 !important;}' +
      '@media(max-width:1000px){.mode-bar{gap:.6rem;}.mode-bar .nav-logo:not(.current) .nav-title{display:none;}}' +
      '@media(max-width:600px){#site-nav{padding:0 .75rem !important;}.mode-bar{gap:.4rem;}.mode-bar .nav-title{display:none;}' +
      '#site-nav .hamburger{margin-left:0;padding:4px 6px;}' +
      '#nav-dark-btn{width:28px;padding:4px 0 4px 6px !important;letter-spacing:1em;text-align:left;overflow:hidden;white-space:nowrap;flex-shrink:0;}' +
      '#search-wrap{flex:1 1 0;min-width:0;margin-left:.5rem !important;}#search-input{width:100% !important;min-width:0;box-sizing:border-box;}}';
    document.head.appendChild(ms);
  }
  /*modes-end*/

  const nav = document.getElementById('site-nav');
  if (nav) {
    nav.innerHTML = `
      ${modeBar}
      <button class="hamburger" style="display:${window.NAV_NO_HAMBURGER?"none":""}" style="display:none" onclick="
        var s = document.querySelector('.sidebar-outer, .sidebar');
        if(s) s.classList.toggle('open');
      ">☰</button>
      <a href="${prefix}error/index.html" id="nav-errors-link"${isActive('error') ? ' class="active"' : ''}>Errors</a>
      <button id="nav-dark-btn" onclick="window.__toggleDark&&window.__toggleDark()" style="background:#111;color:#fff;border:none;padding:4px 12px;border-radius:4px;font-size:12px;cursor:pointer;margin-left:0.5rem;font-weight:600;">🌙 Dark</button>
    `;
  }

  const sidebar = document.getElementById('site-sidebar') || document.querySelector('.sidebar');
  if (sidebar) {
    sidebar.innerHTML = `
      ${link('whats-new', "What's New", 'color:#e8b400;font-weight:700;')}
      <div style="height:1px;background:#e0e0e0;margin:0.5rem 0;"></div>
      ${link('libraries', 'Libraries')}
      ${link('downloads', 'Downloads')}
      ${link('tutorials', 'Tutorials')}
      ${link('reference', 'Reference')}
      ${link('examples', 'Examples')}
      ${link('editor', 'Editor')}
      ${link('about', 'About')}
      <a href="${prefix}error/index.html" class="nav-errors-side${isActive('error') ? ' active' : ''}">Errors</a>
      <a href="https://discord.gg/kARGStXxJf" target="_blank" style="color:#5865F2;font-weight:600;">Discord</a>
    `;
  }

  if (!document.getElementById('nav-shared-style')) {
    const style = document.createElement('style');
    style.id = 'nav-shared-style';
    style.textContent = `
      html.dark-pre body { background:#1a1a2e !important; }
      pre#code-pre { display:none !important; }
      .syntax-block, .impl-block { visibility:hidden; }
      .CodeMirror-scroll { border:none !important; background:transparent !important; }
      .cm-fit .CodeMirror { height:auto; }
      .cm-fit .CodeMirror-scroll { height:auto; max-height:none; overflow-x:auto !important; overflow-y:hidden !important; }
      .CodeMirror-vscrollbar { display:none !important; }

      pre#code-pre { display:none !important; }
      .syntax-block, .impl-block { visibility:hidden; }
      .CodeMirror-scroll { border:none !important; background:transparent !important; }
      .cm-fit .CodeMirror { height:auto; }
      .cm-fit .CodeMirror-scroll { height:auto; max-height:none; overflow-x:auto !important; overflow-y:hidden !important; }
      .CodeMirror-vscrollbar { display:none !important; }

      #site-nav {
        border-bottom: 1px solid #e0e0e0;
        padding: 0 2rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 60px;
        position: sticky;
        top: 0;
        background: #fff;
        z-index: 100;
      }
      .nav-logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
      .nav-logo img { width: 28px; height: 28px; }
      .nav-title { display: flex; flex-direction: column; line-height: 1.15; }
      .nav-title-top  { font-size: 14px; font-weight: 700; color: #e8b400; }
      .nav-title-bottom { font-size: 14px; font-weight: 700; color: #e8b400; }
      #nav-errors-link { margin-left: auto; font-size: 14px; font-weight: 700; color: #e8b400; text-decoration: none; }
      #nav-errors-link:hover { color: #c99700; }
      .hamburger { background: none; border: none; cursor: pointer; font-size: 22px; padding: 4px 8px; display: none; margin-left: 0.5rem; }
      @media (max-width: 768px) { .hamburger { display: block; } }
    `;
    document.head.appendChild(style);
  }

  // Every page, from a small phone to a 4K monitor. Goes after the page's own
  // styles, so it has the last word.
  if (!document.getElementById('fit-style')) {
    const fit = document.createElement('style');
    fit.id = 'fit-style';
    fit.textContent = `
      /* long code scrolls in its own box instead of widening the page */
      .content { min-width: 0; overflow-wrap: break-word; }
      .content > *, .wn-card, .wn-card-body { min-width: 0; max-width: 100%; }
      .content pre, .code-block { max-width: 100%; overflow-x: auto; }
      .content img { max-width: 100%; }
      .code-pair > * { min-width: 0; }
      .sidebar, .sidebar-outer { overflow-y: auto; }
      iframe.example-canvas { height: auto; }
      .nav-errors-side { display: none !important; }
      #search-results { max-width: calc(100vw - 1.5rem); }

      @media (max-width: 1280px) {
        .content { padding-left: 2.5rem; padding-right: 2.5rem; }
        .main { padding: 2.5rem; gap: 2rem; height: auto; max-height: none; }
      }
      @media (max-width: 1000px) {
        .main { flex-direction: column; align-items: stretch; }
        .main .right { justify-content: center; }
        .main button[onclick="toggleHeroEditor()"] { display: none; }
        .scroll-hint { display: none; }
      }
      @media (min-width: 560px) { .examples-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      @media (max-width: 768px) {
        .content { padding: 2rem 1.25rem; }
        .main { padding: 2rem 1.25rem; }
        .examples-section { padding: 3rem 1.25rem; }
        .sidebar, .sidebar-outer { height: calc(100dvh - 60px); }
        .editor-layout { flex-direction: column; }
        .editor-pane, .preview-pane { width: 100%; height: 50%; border-right: none; }
        #search-input { font-size: 16px; }
      }
      @media (max-width: 480px) {
        #nav-errors-link { display: none; }
        .nav-errors-side { display: block !important; }
        /* the search box takes the whole bar while it is in use */
        #search-wrap:focus-within { position: absolute; left: .75rem; right: .75rem; margin: 0 !important; padding: 0; z-index: 2; }
      }
      /* a phone on its side: the whole sidebar scrolls, not just its list */
      @media (max-height: 600px) {
        .sidebar-outer > * { flex: none !important; overflow: visible !important; }
      }

      /* big monitors: centered, and larger the more room there is */
      @media (min-width: 1800px) {
        .layout > .content { margin-left: auto; margin-right: auto; }
        .main { max-width: 1200px; margin: 0 auto; }
      }
      @media (min-width: 2200px) { body { --fit: 1.25; } }
      @media (min-width: 3000px) { body { --fit: 1.6; } }
      @media (min-width: 3600px) { body { --fit: 2; } }
      @media (min-width: 2200px) {
        body { zoom: var(--fit); }
        .layout { min-height: calc(100vh / var(--fit) - 60px); }
        .sidebar, .sidebar-outer { height: calc(100vh / var(--fit) - 60px); }
        /* CodeMirror measures itself wrong inside a zoomed page, so it gets bigger text instead */
        .CodeMirror { zoom: calc(1 / var(--fit)); font-size: calc(var(--code, 16px) * var(--fit)) !important; }
        .cm-static-wrap .CodeMirror, .editor-pane .CodeMirror, #hero-cm-wrap .CodeMirror { --code: 13px; }
      }
    `;
    // the editor fills the window, so its body is as tall as the window
    if (document.querySelector('.editor-layout')) {
      fit.textContent += '@media (min-width: 2200px) { body { height: calc(100vh / var(--fit)) !important; } .layout { min-height: 0; } .sidebar-outer { height: auto; } }' +
        '@media (max-width: 768px) { body { height: 100dvh !important; } .sidebar-outer { height: calc(100dvh - 60px); } footer { display: none; } }';
    }
    document.head.appendChild(fit);
    // an editor made before this has to measure its text again
    document.querySelectorAll('.CodeMirror').forEach(el => el.CodeMirror.refresh());
  }

  // A sketch preview keeps its own size and is scaled down where it doesn't fit
  const preview = document.getElementById('sketch-frame');
  if (preview) {
    const wrap = preview.parentElement;
    wrap.style.position = 'relative';
    wrap.style.width = '100%';
    preview.style.position = 'absolute';
    preview.style.maxWidth = 'none';
    preview.style.transformOrigin = '0 0';
    const scale = function () {
      preview.style.transform = 'scale(' + Math.min(1, wrap.clientWidth / preview.width) + ')';
    };
    scale();
    new ResizeObserver(scale).observe(wrap);
  }

  // The home page's example cards: the sketch fills its card, however wide that is
  document.querySelectorAll('iframe.example-canvas').forEach(function (card) {
    const doc = card.contentDocument;
    if (!doc || !doc.head) return;
    const st = doc.createElement('style');
    st.textContent = 'canvas { width:100vw !important; height:100vh !important; }';
    doc.head.appendChild(st);
  });

  if (!document.getElementById('search-wrap')) {
    const s = document.createElement('script');
    s.src = SITE + '/assets/search.js';
    document.head.appendChild(s);
  }



  // CodeMirror syntax highlighting on reference/example pages
  if (document.querySelector('.syntax-block, .impl-block')) {
    const CDNJS = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16';
    function loadScript(src, cb) {
      const s = document.createElement('script'); s.src = src;
      s.onload = cb; document.head.appendChild(s);
    }
    function loadLink(href) {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href;
      document.head.appendChild(l);
    }
    loadLink(CDNJS + '/codemirror.min.css');
    loadLink(SITE + '/assets/cppmode-theme.css');
    loadScript(CDNJS + '/codemirror.min.js', function() {
      loadScript(SITE + '/assets/cppmode-keywords.js', function() {
        loadScript(SITE + '/assets/cppmode.js', function() {
          const dark = document.body.classList.contains('dark-mode');
          document.querySelectorAll('.syntax-block, .impl-block').forEach(el => {
            if (el.dataset.cmDone) return;
            el.dataset.cmDone = '1';
            const code = el.textContent.trim();
            if (!code) return;
            el.style.display = 'none';
            const wrap = document.createElement('div');
            wrap.className = 'cm-fit';
            el.parentNode.insertBefore(wrap, el);
            const cm = CodeMirror(wrap, {
              value: code,
              mode: 'cppmode',
              theme: dark ? 'cppmode-dark' : 'cppmode',
              readOnly: true,
              lineNumbers: false,
              lineWrapping: false,
              scrollbarStyle: 'native',
              viewportMargin: Infinity,
            });
            cm.setSize('100%', 'auto');
          });
        });
      });
    });
  }

  // Dark mode via CSS class
  (function() {
    if (!document.getElementById('dark-mode-style')) {
      const style = document.createElement('style');
      style.id = 'dark-mode-style';
      style.textContent = `
        body.dark-mode { background:#1a1a2e !important; color:#cdd6f4 !important; }
        body.dark-mode p, body.dark-mode span:not([class*='cm-']), body.dark-mode h1, body.dark-mode h2, body.dark-mode h3, body.dark-mode h4, body.dark-mode li, body.dark-mode label, body.dark-mode td, body.dark-mode th { color:#cdd6f4 !important; }
        body.dark-mode a { color:#89b4fa !important; }
        body.dark-mode #site-nav { background:#181825 !important; border-color:#313244 !important; }
        body.dark-mode .sidebar, body.dark-mode #site-sidebar { background:#181825 !important; }
        body.dark-mode .pane-bar { background:#181825 !important; border-color:#313244 !important; }
        body.dark-mode .editor-pane, body.dark-mode .preview-pane { border-color:#313244 !important; }
        body.dark-mode .page-body, body.dark-mode .main, body.dark-mode .layout { background:#1a1a2e !important; }
        body.dark-mode .example-card, body.dark-mode .ref-card, body.dark-mode .examples-section { background:#1e1e2e !important; border-color:#313244 !important; }
        body.dark-mode pre, body.dark-mode code, body.dark-mode .cm-static-wrap { background:#181825 !important; border-color:#313244 !important; }
        body.dark-mode .btn-run { background:#e8b400 !important; color:#111 !important; }
        body.dark-mode .btn-stop { background:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .nav-title-top, body.dark-mode .nav-title-bottom { color:#e8b400 !important; }
        body.dark-mode #nav-errors-link { color:#e8b400 !important; }
        body.dark-mode .sidebar a.active { color:#e8b400 !important; font-weight:700; }
        body.dark-mode #nav-dark-btn { background:#313244 !important; color:#cdd6f4 !important; border-color:#45475a !important; }
        body.dark-mode .CodeMirror-gutters { background:#181825 !important; border-color:#313244 !important; }
        body.dark-mode #hero-preview, body.dark-mode #hero-preview iframe,
        body.dark-mode #logo-sketch-wrap, body.dark-mode #logo-sketch-wrap iframe { background:#1e1e2e !important; }
        body.dark-mode .CodeMirror-linenumber { color:#6c7086 !important; }
        body.dark-mode input, body.dark-mode select, body.dark-mode textarea { background:#181825 !important; color:#cdd6f4 !important; }
        body.dark-mode ::placeholder { color:#6c7086 !important; }
        /* Reference pages */
        body.dark-mode .content, body.dark-mode .ref-sidebar, body.dark-mode .sidebar-outer { background:#1e1e2e !important; }
        body.dark-mode .syntax-block { background:#181825 !important; color:#f8f8f2 !important; }
        body.dark-mode .impl-block { background:#0d0d0d !important; }
        body.dark-mode .returns-badge { background:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .related-links a { background:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .related-links a:hover { background:#45475a !important; }
        body.dark-mode .params-table th { color:#6c7086 !important; border-color:#313244 !important; }
        body.dark-mode .params-table td { border-color:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .params-table td:first-child { color:#89b4fa !important; }
        body.dark-mode .params-table td:nth-child(2) { color:#a6e3a1 !important; }
        body.dark-mode .methods-table td { border-color:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .methods-table td:first-child { color:#89b4fa !important; }
        body.dark-mode .ref-sidebar a { color:#a6adc8 !important; }
        body.dark-mode .ref-sidebar a:hover { background:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .ref-sidebar a.active { background:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .ref-cat-title { color:#cdd6f4 !important; }
        body.dark-mode .ref-subcat-title { color:#6c7086 !important; }
        body.dark-mode .cat-tag { color:#6c7086 !important; }
        body.dark-mode .content h2 { color:#6c7086 !important; }
        body.dark-mode .content p { color:#cdd6f4 !important; }
        body.dark-mode .topic-title { color:#cdd6f4 !important; border-color:#313244 !important; }
        body.dark-mode .fn-list a { color:#89b4fa !important; }
        body.dark-mode .fn-list a:hover { color:#cdd6f4 !important; }
        body.dark-mode footer { border-color:#313244 !important; color:#6c7086 !important; }
        /* Tutorials */
        body.dark-mode .tutorial-content, body.dark-mode .tutorial-body, body.dark-mode article { background:#1e1e2e !important; color:#cdd6f4 !important; }
        body.dark-mode .cm-static-wrap, body.dark-mode .code-block, body.dark-mode .highlight { background:#181825 !important; border-color:#313244 !important; }
        body.dark-mode blockquote { background:#181825 !important; border-color:#45475a !important; color:#a6adc8 !important; }
        body.dark-mode table { border-color:#313244 !important; }
        body.dark-mode table td, body.dark-mode table th { border-color:#313244 !important; color:#cdd6f4 !important; background:#1e1e2e !important; }
        body.dark-mode .sidebar-outer { background:#181825 !important; }
        body.dark-mode .note, body.dark-mode .warning, body.dark-mode .tip { background:#181825 !important; border-color:#45475a !important; color:#cdd6f4 !important; }
        /* Tutorials index */
        body.dark-mode .tutorial-card { background:#1e1e2e !important; border-color:#313244 !important; }
        body.dark-mode .tutorial-card:hover { background:#313244 !important; }
        body.dark-mode .tc-title { color:#89b4fa !important; }
        body.dark-mode .tc-desc { color:#a6adc8 !important; }
        body.dark-mode .tc-body { background:#181825 !important; border-color:#313244 !important; }
        body.dark-mode .tc-arrow { color:#6c7086 !important; }
        body.dark-mode .section-desc { color:#a6adc8 !important; }
        body.dark-mode .subtitle { color:#6c7086 !important; }
        body.dark-mode .help-box { background:#181825 !important; border-color:#313244 !important; color:#a6adc8 !important; }
        body.dark-mode .content { background:#1a1a2e !important; }
        body.dark-mode .layout { background:#1a1a2e !important; }
        body.dark-mode .path { color:#6c7086 !important; }
        /* Reference titles contrast */
        body.dark-mode .content h1 { color:#cdd6f4 !important; }
        body.dark-mode .content h2 { color:#89b4fa !important; }
        body.dark-mode .ref-sidebar a { color:#a6adc8 !important; }
        body.dark-mode .ref-cat-title { color:#cdd6f4 !important; }
        body.dark-mode .hero-link { color:#89b4fa !important; border-color:#89b4fa !important; }
        body.dark-mode .hero-link:hover { border-color:#cdd6f4 !important; color:#cdd6f4 !important; }
        body.dark-mode .hero-btn-download { background:#e8b400 !important; color:#111 !important; }
        body.dark-mode .hero-btn-editor { background:#4b9cd3 !important; color:#fff !important; }
        /* boxes and text that have a light color of their own */
        body.dark-mode code, body.dark-mode pre, body.dark-mode strong, body.dark-mode .hamburger,
        body.dark-mode .code-block, body.dark-mode .platform-tab.active, body.dark-mode .platform-tab:hover { color:#cdd6f4 !important; }
        body.dark-mode .CodeMirror, body.dark-mode .cm-static-wrap { background:#181825 !important; }
        body.dark-mode .wn-grid, body.dark-mode .lib-grid, body.dark-mode .err-list, body.dark-mode .err-list-item { background:#313244 !important; border-color:#313244 !important; }
        body.dark-mode .wn-card, body.dark-mode .lib-card, body.dark-mode .err-list-item, body.dark-mode .mode-callout, body.dark-mode .processing-callout { background:#1e1e2e !important; border-color:#313244 !important; }
        body.dark-mode .wn-card-title, body.dark-mode .wn-card-body, body.dark-mode .lib-card p { color:#cdd6f4 !important; }
        body.dark-mode .err-sidebar a:hover, body.dark-mode .err-sidebar a.active, body.dark-mode .err-list-item:hover { background:#313244 !important; }
        body.dark-mode .err-sidebar-title, body.dark-mode .err-sidebar a.active { color:#cdd6f4 !important; }
        body.dark-mode .dl-btn-primary { color:#111 !important; }
        body.dark-mode .dl-btn-secondary { background:#313244 !important; border-color:#45475a !important; color:#cdd6f4 !important; }
        body.dark-mode #search-results, body.dark-mode .sr { background:#1e1e2e !important; border-color:#313244 !important; }
        body.dark-mode .sr:hover, body.dark-mode .sr:focus { background:#313244 !important; }
        body.dark-mode .sr-name { color:#cdd6f4; }
        body.dark-mode .sr-desc { color:#a6adc8; }
        body.dark-mode .category a.active { background:#313244 !important; color:#cdd6f4 !important; }
        body.dark-mode .warning-box { background:#2a2618 !important; border-color:#5c5130 !important; color:#cdd6f4 !important; }
        body.dark-mode a[href*="buymeacoffee"] { color:#111 !important; }
      `;
      document.head.appendChild(style);
    }
    function applyDark(on) {
      document.body.classList.toggle('dark-mode', on);
      document.documentElement.classList.remove('dark-pre');
      const btn = document.getElementById('nav-dark-btn');
      if (btn) {
        btn.textContent = on ? '☀️ Light' : '🌙 Dark';
        btn.style.cssText = on
          ? 'background:#fff;color:#111;border:1px solid #555;padding:4px 12px;border-radius:4px;font-size:12px;cursor:pointer;margin-left:0.5rem;font-weight:600;'
          : 'background:#111;color:#fff;border:none;padding:4px 12px;border-radius:4px;font-size:12px;cursor:pointer;margin-left:0.5rem;font-weight:600;';
      }
      if (window.editor && window.editor.setOption)
        window.editor.setOption('theme', on ? 'cppmode-dark' : 'cppmode');
      // Switch static CodeMirror blocks theme
      document.querySelectorAll('.CodeMirror').forEach(el => {
        if (el.CodeMirror) { el.CodeMirror.setOption('theme', on ? 'cppmode-dark' : 'cppmode'); el.CodeMirror.refresh(); }
      });
      // Tell sketch iframes about dark mode
      document.querySelectorAll('iframe').forEach(fr => {
        try { fr.contentWindow.postMessage(on ? 'dark' : 'light', '*'); } catch(e) {}
      });
      try { localStorage.setItem('darkMode', on ? '1' : '0'); } catch(e) {}
    }
    window.__toggleDark = function() {
      applyDark(!document.body.classList.contains('dark-mode'));
    };
    try {
      if (localStorage.getItem('darkMode') === '1') applyDark(true);
    } catch(e) {}
  })();
})();
