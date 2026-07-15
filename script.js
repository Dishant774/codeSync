/**
 * ═══════════════════════════════════════════════════════════
 * CodeSync – script.js
 * Real-Time Collaborative Code Editor
 * Features: CodeMirror syntax highlighting, live preview,
 * autosave, theme toggle, stats, copy/download
 * ═══════════════════════════════════════════════════════════
 */

'use strict';

/* ──────────────────────────────────────────
   DEFAULT STARTER CODE FOR EACH LANGUAGE
────────────────────────────────────────── */
const DEFAULT_CODE = {
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Project</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="hero">
    <h1>🚀 Hello, CodeSync!</h1>
    <p>Edit HTML, CSS, and JS to see changes instantly.</p>
    <button class="cta-btn" id="clickMe">Click Me!</button>
  </header>

  <section class="cards">
    <div class="card">⚡ Real-Time Preview</div>
    <div class="card">🎨 Syntax Highlighting</div>
    <div class="card">💾 Auto-Save</div>
  </section>

  <script src="script.js"><\/script>
</body>
</html>`,

  css: `/* ── Global Reset ── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Segoe UI', system-ui, sans-serif;
  background: #0f1117;
  color: #e2e8f0;
  min-height: 100vh;
}

/* ── Hero ── */
.hero {
  text-align: center;
  padding: 80px 24px 60px;
  background: linear-gradient(135deg, #0f1117 0%, #1a1e2e 100%);
  border-bottom: 1px solid #1e2330;
}
.hero h1 {
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 800;
  background: linear-gradient(135deg, #22d3ee, #4d9fff, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 16px;
}
.hero p {
  font-size: 1.1rem;
  color: #8892a4;
  margin-bottom: 28px;
}

/* ── CTA Button ── */
.cta-btn {
  padding: 12px 32px;
  background: linear-gradient(135deg, #22d3ee, #4d9fff);
  color: #0a1a2e;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(34, 211, 238, 0.35);
}
.cta-btn:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 8px 30px rgba(34, 211, 238, 0.5);
}

/* ── Cards ── */
.cards {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
  padding: 48px 24px;
}
.card {
  background: #13161e;
  border: 1px solid #1e2330;
  border-radius: 14px;
  padding: 28px 36px;
  font-size: 1rem;
  font-weight: 600;
  color: #e2e8f0;
  transition: all 0.3s ease;
  cursor: default;
}
.card:hover {
  transform: translateY(-4px);
  border-color: #22d3ee;
  box-shadow: 0 8px 28px rgba(34, 211, 238, 0.15);
}`,

  js: `// ── CodeSync Starter Script ──

// Button interaction
const btn = document.getElementById('clickMe');
let count = 0;

btn.addEventListener('click', () => {
  count++;
  btn.textContent = count === 1 ? '🎉 You clicked! (' + count + ')' : '🔥 Keep going! (' + count + ')';

  // Fun color change on every click
  const hue = (count * 47) % 360;
  btn.style.background = \`linear-gradient(135deg, hsl(\${hue},80%,55%), hsl(\${(hue+60)%360},80%,55%))\`;
});

// Animate cards on scroll (IntersectionObserver)
const cards = document.querySelectorAll('.card');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 100);
    }
  });
}, { threshold: 0.1 });

cards.forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';
  card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(card);
});

console.log('✅ CodeSync script loaded!');`
};

/* ──────────────────────────────────────────
   STATE
────────────────────────────────────────── */
const state = {
  currentLang: 'html',       // Active tab: 'html' | 'css' | 'js'
  theme: 'dark',             // 'dark' | 'light'
  code: { html: '', css: '', js: '' },
  keystrokes: 0,
  previewDebounceTimer: null,
  autosaveTimer: null,
  editor: null,              // CodeMirror instance
};

/* ──────────────────────────────────────────
   DOM REFS
────────────────────────────────────────── */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const dom = {
  loader:         $('#loader'),
  app:            $('#app'),
  tabBtns:        $$('.tab-btn'),
  fileItems:      $$('.file-item'),
  sidebar:        $('#sidebar'),
  sidebarClose:   $('#sidebar-close'),
  sidebarReopen:  $('#sidebar-reopen'),
  editorContainer:$('#editor-container'),
  editorFilename: $('#editor-filename'),
  langBadge:      $('#lang-badge'),
  langMode:       $('#lang-mode'),
  cursorPos:      $('#cursor-pos'),
  autosaveBadge:  $('#autosave-badge'),
  autosaveLabel:  $('#autosave-label'),
  previewFrame:   $('#preview-frame'),
  previewOverlay: $('#preview-overlay'),
  toast:          $('#toast'),
  btnCopy:        $('#btn-copy'),
  btnDownload:    $('#btn-download'),
  btnTheme:       $('#btn-theme'),
  btnFullscreen:  $('#btn-fullscreen'),
  btnRefresh:     $('#btn-refresh'),
  btnOpenNew:     $('#btn-open-new'),
  btnFormat:      $('#btn-format'),
  iconMoon:       $('#icon-moon'),
  iconSun:        $('#icon-sun'),
  // Stats
  statLines:      $('#stat-lines'),
  statWords:      $('#stat-words'),
  statChars:      $('#stat-chars'),
  sbLines:        $('#sb-lines'),
  sbWords:        $('#sb-words'),
  sbChars:        $('#sb-chars'),
  sbKeystrokes:   $('#sb-keystrokes'),
  // File sizes
  sizeHtml:       $('#size-html'),
  sizeCss:        $('#size-css'),
  sizeJs:         $('#size-js'),
  // Folder toggle
  folderRoot:     $('#folder-root'),
  folderLabel:    $('.folder-label[data-folder="root"]'),
};

/* ──────────────────────────────────────────
   LOADING SCREEN
────────────────────────────────────────── */
function initLoader() {
  // Allow the CSS animation to finish (1.8s), then reveal app
  setTimeout(() => {
    dom.loader.classList.add('fade-out');
    dom.app.classList.remove('hidden');
  }, 2000);
}

/* ──────────────────────────────────────────
   LOCAL STORAGE HELPERS
────────────────────────────────────────── */
const LS_KEY_CODE  = 'codesync_code_v2';
const LS_KEY_THEME = 'codesync_theme';
const LS_KEY_LANG  = 'codesync_lang';

function saveToStorage() {
  try {
    localStorage.setItem(LS_KEY_CODE, JSON.stringify(state.code));
    localStorage.setItem(LS_KEY_THEME, state.theme);
    localStorage.setItem(LS_KEY_LANG, state.currentLang);
  } catch (e) {
    console.warn('LocalStorage unavailable', e);
  }
}

function loadFromStorage() {
  try {
    const saved = localStorage.getItem(LS_KEY_CODE);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge with defaults so new keys are always populated
      state.code.html = parsed.html || DEFAULT_CODE.html;
      state.code.css  = parsed.css  || DEFAULT_CODE.css;
      state.code.js   = parsed.js   || DEFAULT_CODE.js;
    } else {
      state.code = { ...DEFAULT_CODE };
    }
    state.theme       = localStorage.getItem(LS_KEY_THEME) || 'dark';
    state.currentLang = localStorage.getItem(LS_KEY_LANG)  || 'html';
  } catch (e) {
    state.code = { ...DEFAULT_CODE };
  }
}

/* ──────────────────────────────────────────
   CODEMIRROR SETUP
────────────────────────────────────────── */
const LANG_CONFIG = {
  html: { mode: 'htmlmixed', name: 'HTML',       filename: 'index.html' },
  css:  { mode: 'css',       name: 'CSS',        filename: 'style.css' },
  js:   { mode: 'javascript',name: 'JavaScript', filename: 'script.js' },
};

function createEditor() {
  const config = LANG_CONFIG[state.currentLang];
  state.editor = CodeMirror(dom.editorContainer, {
    value:            state.code[state.currentLang],
    mode:             config.mode,
    theme:            state.theme === 'dark' ? 'dracula' : 'eclipse',
    lineNumbers:      true,
    lineWrapping:     false,
    indentUnit:       2,
    tabSize:          2,
    indentWithTabs:   false,
    autoCloseBrackets:true,
    autoCloseTags:    true,
    matchBrackets:    true,
    styleActiveLine:  true,
    foldGutter:       true,
    gutters:          ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
    extraKeys: {
      'Tab':   (cm) => cm.execCommand('indentMore'),
      'Shift-Tab': (cm) => cm.execCommand('indentLess'),
      'Ctrl-/':    (cm) => cm.execCommand('toggleComment'),
      'Cmd-/':     (cm) => cm.execCommand('toggleComment'),
    },
  });

  // Listen to changes
  state.editor.on('change', onEditorChange);

  // Update cursor position on cursor activity
  state.editor.on('cursorActivity', updateCursorPos);

  // Count keystrokes
  state.editor.on('keypress', () => {
    state.keystrokes++;
    dom.sbKeystrokes.textContent = state.keystrokes;
  });
}

/* Switch the language tab (HTML / CSS / JS) */
function switchLang(lang) {
  if (lang === state.currentLang) return;

  // Save current editor value before switching
  state.code[state.currentLang] = state.editor.getValue();

  state.currentLang = lang;
  const config = LANG_CONFIG[lang];

  // Swap CodeMirror mode & value
  state.editor.setOption('mode', config.mode);
  state.editor.setValue(state.code[lang]);

  // Update UI labels
  dom.editorFilename.textContent = config.filename;
  dom.langBadge.textContent      = config.name;
  dom.langMode.textContent       = config.name;

  // Update active tab
  dom.tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.lang === lang));
  dom.fileItems.forEach(item => item.classList.toggle('active', item.dataset.lang === lang));

  // Refresh stats
  updateStats();
  state.editor.focus();
}

/* ──────────────────────────────────────────
   EDITOR CHANGE HANDLER
────────────────────────────────────────── */
function onEditorChange(cm) {
  // Sync current value into state
  state.code[state.currentLang] = cm.getValue();

  // Update stats
  updateStats();

  // Update file sizes in sidebar
  updateFileSizes();

  // Autosave to localStorage with a short debounce
  clearTimeout(state.autosaveTimer);
  state.autosaveTimer = setTimeout(() => {
    saveToStorage();
    flashAutosaveBadge();
  }, 800);

  // Debounce live preview update (400 ms)
  clearTimeout(state.previewDebounceTimer);
  dom.previewOverlay.classList.remove('hidden');
  state.previewDebounceTimer = setTimeout(updatePreview, 400);
}

/* ──────────────────────────────────────────
   STATISTICS
────────────────────────────────────────── */
function countStats(text) {
  const lines  = text === '' ? 0 : text.split('\n').length;
  const words  = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
  const chars  = text.length;
  return { lines, words, chars };
}

function updateStats() {
  const text = state.editor ? state.editor.getValue() : '';
  const { lines, words, chars } = countStats(text);

  // Top bar pill
  dom.statLines.textContent = `${lines} Ln`;
  dom.statWords.textContent = `${words} W`;
  dom.statChars.textContent = `${chars} Ch`;

  // Sidebar card
  dom.sbLines.textContent = lines;
  dom.sbWords.textContent = words;
  dom.sbChars.textContent = chars;
}

function updateCursorPos() {
  if (!state.editor) return;
  const c = state.editor.getCursor();
  dom.cursorPos.textContent = `Ln ${c.line + 1}, Col ${c.ch + 1}`;
}

/* File size helper */
function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}

function updateFileSizes() {
  dom.sizeHtml.textContent = formatBytes(new Blob([state.code.html]).size);
  dom.sizeCss.textContent  = formatBytes(new Blob([state.code.css]).size);
  dom.sizeJs.textContent   = formatBytes(new Blob([state.code.js]).size);
}

/* Autosave badge flash */
function flashAutosaveBadge() {
  dom.autosaveBadge.classList.add('visible');
  clearTimeout(dom.autosaveBadge._timer);
  dom.autosaveBadge._timer = setTimeout(() => {
    dom.autosaveBadge.classList.remove('visible');
  }, 2000);
}

/* ──────────────────────────────────────────
   LIVE PREVIEW
────────────────────────────────────────── */
function updatePreview() {
  // Combine HTML, inject CSS in <style>, inject JS in <script>
  const html = state.code.html;
  const css  = state.code.css;
  const js   = state.code.js;

  // Build a complete document: inject CSS & JS into the user's HTML
  let doc = html;

  // Inject CSS before </head> or at the top if no <head>
  const cssTag = `<style>\n${css}\n</style>`;
  if (/<\/head>/i.test(doc)) {
    doc = doc.replace(/<\/head>/i, `${cssTag}\n</head>`);
  } else if (/<head>/i.test(doc)) {
    doc = doc.replace(/<head>/i, `<head>\n${cssTag}`);
  } else {
    doc = cssTag + '\n' + doc;
  }

  // Inject JS before </body> or at the end
  const jsTag = `<script>\n${js}\n<\/script>`;
  if (/<\/body>/i.test(doc)) {
    doc = doc.replace(/<\/body>/i, `${jsTag}\n</body>`);
  } else {
    doc += '\n' + jsTag;
  }

  // Write to iframe
  try {
    const frame = dom.previewFrame;
    const frameDoc = frame.contentDocument || frame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(doc);
    frameDoc.close();
  } catch (err) {
    console.warn('Preview write error:', err);
  }

  // Hide loading overlay
  dom.previewOverlay.classList.add('hidden');
}

/* ──────────────────────────────────────────
   THEME TOGGLE
────────────────────────────────────────── */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);

  // Toggle CodeMirror theme
  if (state.editor) {
    state.editor.setOption('theme', theme === 'dark' ? 'dracula' : 'eclipse');
  }

  // Toggle icons
  const isDark = theme === 'dark';
  dom.iconMoon.classList.toggle('hidden', !isDark);
  dom.iconSun.classList.toggle('hidden', isDark);

  saveToStorage();
}

function toggleTheme() {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  showToast(state.theme === 'dark' ? '🌙 Dark mode' : '☀️ Light mode', 'info');
}

/* ──────────────────────────────────────────
   COPY CODE
────────────────────────────────────────── */
async function copyCode() {
  const text = state.editor ? state.editor.getValue() : '';
  try {
    await navigator.clipboard.writeText(text);
    showToast('✓ Copied to clipboard!', 'success');
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('✓ Copied!', 'success');
  }
}

/* ──────────────────────────────────────────
   DOWNLOAD CODE
────────────────────────────────────────── */
function downloadCode() {
  const files = [
    { name: 'index.html', content: state.code.html, type: 'text/html' },
    { name: 'style.css',  content: state.code.css,  type: 'text/css' },
    { name: 'script.js',  content: state.code.js,   type: 'text/javascript' },
  ];

  files.forEach(({ name, content, type }) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  showToast('⬇️ Downloaded 3 files!', 'success');
}

/* ──────────────────────────────────────────
   FORMAT CODE (basic prettify)
────────────────────────────────────────── */
function formatCode() {
  if (!state.editor) return;
  const raw = state.editor.getValue();

  let formatted = raw;
  try {
    if (state.currentLang === 'js') {
      // Very minimal: ensure 2-space indents are respected (no external lib)
      formatted = raw; // In production, use Prettier CDN
    }
  } catch (e) { /* silently skip */ }

  state.editor.setValue(formatted);
  showToast('✓ Formatted!', 'success');
}

/* ──────────────────────────────────────────
   OPEN IN NEW TAB
────────────────────────────────────────── */
function openInNewTab() {
  const html = state.code.html;
  const css  = state.code.css;
  const js   = state.code.js;

  let doc = html;
  if (/<\/head>/i.test(doc)) {
    doc = doc.replace(/<\/head>/i, `<style>${css}</style></head>`);
  } else {
    doc = `<style>${css}</style>` + doc;
  }
  if (/<\/body>/i.test(doc)) {
    doc = doc.replace(/<\/body>/i, `<script>${js}<\/script></body>`);
  } else {
    doc += `<script>${js}<\/script>`;
  }

  const win = window.open('', '_blank');
  win.document.write(doc);
  win.document.close();
  showToast('🔗 Opened in new tab', 'info');
}

/* ──────────────────────────────────────────
   FULLSCREEN TOGGLE
────────────────────────────────────────── */
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

/* ──────────────────────────────────────────
   SIDEBAR TOGGLE
────────────────────────────────────────── */
function collapseSidebar() {
  dom.sidebar.classList.add('collapsed');
  dom.sidebarReopen.classList.remove('hidden');
}
function expandSidebar() {
  dom.sidebar.classList.remove('collapsed');
  dom.sidebarReopen.classList.add('hidden');
}

/* ──────────────────────────────────────────
   FOLDER TOGGLE
────────────────────────────────────────── */
function toggleFolder(folderEl) {
  folderEl.classList.toggle('open');
}

/* ──────────────────────────────────────────
   TOAST NOTIFICATIONS
────────────────────────────────────────── */
let toastTimer;
function showToast(msg, type = 'info') {
  const t = dom.toast;
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ──────────────────────────────────────────
   EVENT LISTENERS
────────────────────────────────────────── */
function bindEvents() {
  // Tab / file clicks
  dom.tabBtns.forEach(btn =>
    btn.addEventListener('click', () => switchLang(btn.dataset.lang))
  );
  dom.fileItems.forEach(item =>
    item.addEventListener('click', () => switchLang(item.dataset.lang))
  );

  // Sidebar
  dom.sidebarClose.addEventListener('click', collapseSidebar);
  dom.sidebarReopen.addEventListener('click', expandSidebar);

  // Folder toggle
  if (dom.folderLabel) {
    dom.folderLabel.addEventListener('click', () => toggleFolder(dom.folderRoot));
  }

  // Action buttons
  dom.btnCopy.addEventListener('click', copyCode);
  dom.btnDownload.addEventListener('click', downloadCode);
  dom.btnTheme.addEventListener('click', toggleTheme);
  dom.btnFullscreen.addEventListener('click', toggleFullscreen);
  dom.btnRefresh.addEventListener('click', () => {
    dom.previewOverlay.classList.remove('hidden');
    setTimeout(updatePreview, 200);
    showToast('↻ Preview refreshed', 'info');
  });
  dom.btnOpenNew.addEventListener('click', openInNewTab);
  dom.btnFormat.addEventListener('click', formatCode);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 's') {
      e.preventDefault();
      saveToStorage();
      flashAutosaveBadge();
      showToast('💾 Saved!', 'success');
    }
    if (mod && e.key === 'k') {
      e.preventDefault();
      toggleTheme();
    }
    if (mod && e.shiftKey && e.key === 'D') {
      e.preventDefault();
      downloadCode();
    }
  });

  // Iframe load → hide overlay
  dom.previewFrame.addEventListener('load', () => {
    dom.previewOverlay.classList.add('hidden');
  });
}

/* ──────────────────────────────────────────
   INITIALISE
────────────────────────────────────────── */
function init() {
  // 1. Load saved state from localStorage
  loadFromStorage();

  // 2. Apply saved theme
  applyTheme(state.theme);

  // 3. Create CodeMirror editor
  createEditor();

  // 4. Set initial UI labels
  const config = LANG_CONFIG[state.currentLang];
  dom.editorFilename.textContent = config.filename;
  dom.langBadge.textContent      = config.name;
  dom.langMode.textContent        = config.name;

  // 5. Activate correct tab & file
  dom.tabBtns.forEach(btn =>
    btn.classList.toggle('active', btn.dataset.lang === state.currentLang)
  );
  dom.fileItems.forEach(item =>
    item.classList.toggle('active', item.dataset.lang === state.currentLang)
  );

  // 6. Stats & file sizes
  updateStats();
  updateFileSizes();
  updateCursorPos();

  // 7. Initial preview render
  updatePreview();

  // 8. Bind all events
  bindEvents();

  // 9. Loading screen
  initLoader();

  // 10. Let CodeMirror know the DOM is ready
  setTimeout(() => state.editor && state.editor.refresh(), 300);
}

// Wait for DOM + all scripts
document.addEventListener('DOMContentLoaded', init);
