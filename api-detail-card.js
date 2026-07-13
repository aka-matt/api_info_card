/**
 * <api-detail-card>
 * --------------------------------------------------------------------
 * API detail card implemented as a native Web Component.
 *
 * Usage:
 *   <script type="module" src="./api-detail-card.js"></script>
 *   <api-detail-card
 *     method="POST"
 *     endpoint="/v1/chat/completions"
 *     title="Create Chat Completion"
 *     description="Creates a model response for the given conversation."
 *   ></api-detail-card>
 *
 * A full configuration can also be passed via a JavaScript property:
 *   card.config = { method, endpoint, title, description, parameters,
 *                   requestExample, responseExample, codeExamples }
 *
 * Themes: theme="light" | "dark" | "auto"
 */

const METHOD_COLORS = {
  GET: { bg: '#dcfce7', fg: '#166534', border: '#86efac' },
  POST: { bg: '#dbeafe', fg: '#1d4ed8', border: '#93c5fd' },
  PUT: { bg: '#ffedd5', fg: '#9a3412', border: '#fdba74' },
  PATCH: { bg: '#ffedd5', fg: '#9a3412', border: '#fdba74' },
  DELETE: { bg: '#fee2e2', fg: '#b91c1c', border: '#fca5a5' },
};

const TEMPLATE = `
<style>
  :host {
    /* Default CSS Variables; the host page can override them. */
    --api-card-bg: #ffffff;
    --api-card-text: #1f2328;
    --api-card-muted: #57606a;
    --api-card-border: #d0d7de;
    --api-card-radius: 10px;
    --api-card-shadow: 0 1px 2px rgba(31, 35, 40, 0.04), 0 4px 12px rgba(31, 35, 40, 0.06);
    --api-card-accent: #0969da;
    --api-card-code-bg: #f6f8fa;
    --api-card-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
    --api-card-code-font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;

    display: block;
    box-sizing: border-box;
    font-family: var(--api-card-font-family);
    color: var(--api-card-text);
    background: var(--api-card-bg);
    border: 1px solid var(--api-card-border);
    border-radius: var(--api-card-radius);
    box-shadow: var(--api-card-shadow);
    overflow: hidden;
    transition: background-color 0.2s, color 0.2s, border-color 0.2s;
  }

  :host([hidden]) { display: none; }

  /* Dark theme is controlled explicitly via attribute. */
  :host([theme="dark"]) {
    --api-card-bg: #0d1117;
    --api-card-text: #e6edf3;
    --api-card-muted: #8b949e;
    --api-card-border: #30363d;
    --api-card-accent: #58a6ff;
    --api-card-code-bg: #161b22;
    --api-card-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.4);
  }

  /* auto theme: follows the system */
  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) {
      --api-card-bg: #0d1117;
      --api-card-text: #e6edf3;
      --api-card-muted: #8b949e;
      --api-card-border: #30363d;
      --api-card-accent: #58a6ff;
      --api-card-code-bg: #161b22;
      --api-card-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 4px 12px rgba(0, 0, 0, 0.4);
    }
  }

  .card { padding: 20px 24px; }

  .card-header { margin-bottom: 16px; }

  .card-title {
    margin: 0 0 6px 0;
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--api-card-text);
  }

  .card-description {
    margin: 0 0 14px 0;
    font-size: 14px;
    line-height: 1.6;
    color: var(--api-card-muted);
  }

  .endpoint-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 10px 12px;
    background: var(--api-card-code-bg);
    border-radius: 6px;
    border: 1px solid var(--api-card-border);
  }

  .method-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 3px 10px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    border-radius: 999px;
    background: #dbeafe;
    color: #1d4ed8;
    border: 1px solid #93c5fd;
    font-family: var(--api-card-code-font-family);
    flex-shrink: 0;
  }

  .endpoint-code {
    font-family: var(--api-card-code-font-family);
    font-size: 13px;
    color: var(--api-card-text);
    word-break: break-all;
    flex: 1;
    min-width: 0;
  }

  .card-section {
    margin-top: 18px;
    border-top: 1px solid var(--api-card-border);
    padding-top: 14px;
  }

  .section-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 6px 0;
    background: transparent;
    border: 0;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--api-card-muted);
  }
  .section-toggle:hover { color: var(--api-card-text); }
  .section-toggle:focus-visible {
    outline: 2px solid var(--api-card-accent);
    outline-offset: 2px;
    border-radius: 4px;
  }

  .toggle-icon {
    transition: transform 0.2s;
    font-size: 12px;
  }
  .section-toggle[aria-expanded="false"] .toggle-icon {
    transform: rotate(-90deg);
  }

  .section-content { padding-top: 10px; }

  /* Parameters */
  .params-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  @media (max-width: 640px) {
    .params-list { grid-template-columns: 1fr; }
  }

  .param-row {
    padding: 12px 14px;
    border: 1px solid var(--api-card-border);
    border-radius: 6px;
    background: var(--api-card-bg);
  }

  .param-header {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }

  .param-name {
    font-family: var(--api-card-code-font-family);
    font-size: 13px;
    font-weight: 600;
    color: var(--api-card-text);
  }

  .param-type {
    font-family: var(--api-card-code-font-family);
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--api-card-code-bg);
    color: var(--api-card-muted);
    border: 1px solid var(--api-card-border);
  }

  .param-required {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 4px;
    background: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-weight: 600;
  }

  :host([theme="dark"]) .param-required {
    background: rgba(248, 81, 73, 0.15);
    color: #ff7b72;
    border-color: rgba(248, 81, 73, 0.4);
  }

  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) .param-required {
      background: rgba(248, 81, 73, 0.15);
      color: #ff7b72;
      border-color: rgba(248, 81, 73, 0.4);
    }
  }

  .param-description {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: var(--api-card-muted);
  }

  /* Code blocks */
  .code-block {
    position: relative;
    margin: 0;
    background: var(--api-card-code-bg);
    border: 1px solid var(--api-card-border);
    border-radius: 6px;
    overflow: hidden;
  }

  .code-block code {
    display: block;
    padding: 14px 16px;
    font-family: var(--api-card-code-font-family);
    font-size: 13px;
    line-height: 1.55;
    color: var(--api-card-text);
    overflow-x: auto;
    white-space: pre;
    tab-size: 2;
  }

  /* Code example tabs */
  .code-tabs {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--api-card-border);
    margin-bottom: 10px;
    flex-wrap: wrap;
  }

  .code-tab {
    appearance: none;
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    padding: 8px 14px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    color: var(--api-card-muted);
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;
  }

  .code-tab:hover { color: var(--api-card-text); }

  .code-tab[aria-selected="true"] {
    color: var(--api-card-accent);
    border-bottom-color: var(--api-card-accent);
  }

  .code-tab:focus-visible {
    outline: 2px solid var(--api-card-accent);
    outline-offset: -2px;
    border-radius: 4px;
  }

  .code-panel { position: relative; }

  .copy-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    appearance: none;
    background: var(--api-card-bg);
    border: 1px solid var(--api-card-border);
    border-radius: 5px;
    padding: 4px 10px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    color: var(--api-card-muted);
    cursor: pointer;
    transition: background 0.15s, color 0.15s, border-color 0.15s;
    z-index: 1;
  }

  .copy-btn:hover {
    background: var(--api-card-code-bg);
    color: var(--api-card-text);
    border-color: var(--api-card-accent);
  }

  .copy-btn:focus-visible {
    outline: 2px solid var(--api-card-accent);
    outline-offset: 2px;
  }

  .copy-btn[data-state="copied"] {
    color: #166534;
    border-color: #86efac;
    background: #dcfce7;
  }

  :host([theme="dark"]) .copy-btn[data-state="copied"] {
    color: #4ade80;
    border-color: rgba(74, 222, 128, 0.4);
    background: rgba(74, 222, 128, 0.12);
  }

  @media (prefers-color-scheme: dark) {
    :host([theme="auto"]) .copy-btn[data-state="copied"] {
      color: #4ade80;
      border-color: rgba(74, 222, 128, 0.4);
      background: rgba(74, 222, 128, 0.12);
    }
  }

  /* Copy button may sit on top of code; ensure spacing on small screens */
  @media (max-width: 480px) {
    .card { padding: 16px; }
    .code-block code { padding: 14px 14px 36px; }
  }
</style>

<div class="card" part="card">
  <header class="card-header" part="header">
    <h2 class="card-title" data-title part="title" hidden></h2>
    <p class="card-description" data-description part="description" hidden></p>
    <div class="endpoint-row" part="endpoint">
      <span class="method-badge" data-method part="method-badge"></span>
      <code class="endpoint-code" data-endpoint part="endpoint-code"></code>
    </div>
  </header>

  <section class="card-section" data-params-section part="parameters" hidden>
    <button
      type="button"
      class="section-toggle"
      data-action="toggle-section"
      data-section="params"
      aria-expanded="true"
    >
      <span>Parameters</span>
      <span class="toggle-icon" aria-hidden="true">▾</span>
    </button>
    <div class="section-content" data-section-content="params">
      <div class="params-list" data-params-list role="list"></div>
    </div>
  </section>

  <section class="card-section" data-request-section part="request" hidden>
    <button
      type="button"
      class="section-toggle"
      data-action="toggle-section"
      data-section="request"
      aria-expanded="true"
    >
      <span>Request Body</span>
      <span class="toggle-icon" aria-hidden="true">▾</span>
    </button>
    <div class="section-content" data-section-content="request">
      <pre class="code-block"><code data-request-example></code></pre>
    </div>
  </section>

  <section class="card-section" data-response-section part="response" hidden>
    <button
      type="button"
      class="section-toggle"
      data-action="toggle-section"
      data-section="response"
      aria-expanded="true"
    >
      <span>Response</span>
      <span class="toggle-icon" aria-hidden="true">▾</span>
    </button>
    <div class="section-content" data-section-content="response">
      <pre class="code-block"><code data-response-example></code></pre>
    </div>
  </section>

  <section class="card-section" data-code-section part="code" hidden>
    <div class="code-tabs" role="tablist" aria-label="Code examples">
      <button
        type="button"
        role="tab"
        class="code-tab"
        data-action="select-tab"
        data-tab="curl"
        aria-selected="true"
        tabindex="0"
      >cURL</button>
      <button
        type="button"
        role="tab"
        class="code-tab"
        data-action="select-tab"
        data-tab="javascript"
        aria-selected="false"
        tabindex="-1"
      >JavaScript</button>
      <button
        type="button"
        role="tab"
        class="code-tab"
        data-action="select-tab"
        data-tab="python"
        aria-selected="false"
        tabindex="-1"
      >Python</button>
    </div>
    <div class="code-panel"
         data-tab-content="curl"
         role="tabpanel"
         aria-label="cURL example">
      <button type="button"
              class="copy-btn"
              data-action="copy-code"
              data-lang="curl"
              aria-label="Copy cURL code">Copy</button>
      <pre class="code-block"><code></code></pre>
    </div>
    <div class="code-panel"
         data-tab-content="javascript"
         role="tabpanel"
         aria-label="JavaScript example"
         hidden>
      <button type="button"
              class="copy-btn"
              data-action="copy-code"
              data-lang="javascript"
              aria-label="Copy JavaScript code">Copy</button>
      <pre class="code-block"><code></code></pre>
    </div>
    <div class="code-panel"
         data-tab-content="python"
         role="tabpanel"
         aria-label="Python example"
         hidden>
      <button type="button"
              class="copy-btn"
              data-action="copy-code"
              data-lang="python"
              aria-label="Copy Python code">Copy</button>
      <pre class="code-block"><code></code></pre>
    </div>
  </section>
</div>
`;

/**
 * Copies text. Tries the Clipboard API first, falls back to a temporary
 * textarea + execCommand('copy') when the API is unavailable or fails.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
async function copyText(text) {
  // 1. Try the Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fall through to the legacy fallback below.
    }
  }

  // 2. Fallback: temporary textarea + execCommand('copy')
  const textarea = document.createElement('textarea');
  textarea.value = text;
  // Avoid layout shift and the textarea being visibly selected.
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

/**
 * Builds default code examples from method, endpoint, and requestExample.
 */
/**
 * Encodes a plain key/value object as an `application/x-www-form-urlencoded`
 * string. Returns null when there is nothing to encode.
 */
function encodeFormBody(obj) {
  if (obj == null || typeof obj !== 'object') return null;
  try {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(obj)) {
      if (v === undefined) continue;
      params.append(k, v == null ? '' : String(v));
    }
    return params.toString();
  } catch (_) {
    return Object.entries(obj)
      .map(([k, v]) =>
        `${encodeURIComponent(k)}=${encodeURIComponent(v == null ? '' : String(v))}`
      )
      .join('&');
  }
}

/**
 * Formats an `application/x-www-form-urlencoded` body as a multi-line block,
 * one `key=value` pair per line. Easier to scan than the single-line form.
 */
function formatFormBodyForDisplay(obj) {
  if (obj == null || typeof obj !== 'object') return '';
  return Object.entries(obj)
    .map(([k, v]) => `${k}=${v == null ? '' : v}`)
    .join('\n');
}

function buildDefaultCodeExamples({
  method,
  endpoint,
  requestExample,
  requestContentType,
}) {
  const url = `https://example.com${endpoint || ''}`;
  const isForm =
    String(requestContentType || '')
      .toLowerCase()
      .trim() === 'application/x-www-form-urlencoded';
  const hasBody =
    method !== 'GET' && method !== 'HEAD' && requestExample != null;
  const bodyObj = hasBody ? requestExample : null;
  const bodyStr = bodyObj != null ? JSON.stringify(bodyObj) : '';

  // ---- cURL ----
  let curl;
  if (bodyObj != null && isForm) {
    // application/x-www-form-urlencoded: one --data-urlencode per field.
    const pairs = Object.entries(bodyObj)
      .map(([k, v]) => {
        const value = v == null ? '' : String(v);
        return `  --data-urlencode '${k}=${value.replace(/'/g, "'\\''")}'`;
      })
      .join(' \\\n');
    curl =
      `curl -X ${method} "${url}" \\\n` +
      `  --header 'Content-Type: application/x-www-form-urlencoded' \\\n` +
      pairs;
  } else if (bodyObj != null) {
    curl =
      `curl -X ${method} "${url}" \\\n` +
      `  -H "Content-Type: application/json" \\\n` +
      `  -d '${bodyStr.replace(/'/g, "'\\''")}'`;
  } else {
    curl = `curl -X ${method} "${url}"`;
  }

  // ---- JavaScript fetch ----
  let js;
  if (bodyObj != null && isForm) {
    const appends = Object.entries(bodyObj)
      .map(([k, v]) => {
        const value = v == null ? '' : String(v);
        return `params.append('${k}', '${value.replace(/'/g, "'\\''")}');`;
      })
      .join('\n');
    js =
      `const params = new URLSearchParams();\n${appends}\n\n` +
      `const response = await fetch('${url}', {\n` +
      `  method: '${method}',\n` +
      `  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },\n` +
      `  body: params\n` +
      `});\n` +
      `const data = await response.json();\nconsole.log(data);`;
  } else if (bodyObj != null) {
    js =
      `const response = await fetch('${url}', {\n` +
      `  method: '${method}',\n` +
      `  headers: { 'Content-Type': 'application/json' },\n` +
      `  body: JSON.stringify(${bodyStr})\n` +
      `});\n` +
      `const data = await response.json();\nconsole.log(data);`;
  } else {
    js =
      `const response = await fetch('${url}', {\n` +
      `  method: '${method}'\n` +
      `});\n` +
      `const data = await response.json();\nconsole.log(data);`;
  }

  // ---- Python requests ----
  const pyMethod = {
    GET: 'get',
    POST: 'post',
    PUT: 'put',
    PATCH: 'patch',
    DELETE: 'delete',
    HEAD: 'head',
    OPTIONS: 'options',
  }[method] || method.toLowerCase();

  let py;
  if (bodyObj != null && isForm) {
    const pyBody = JSON.stringify(bodyObj, null, 4)
      .split('\n')
      .map((line, i) => (i === 0 ? line : '    ' + line))
      .join('\n');
    py =
      `import requests\n\n` +
      `response = requests.${pyMethod}(\n` +
      `    '${url}',\n` +
      `    data=${pyBody}\n` +
      `)\n` +
      `print(response.json())`;
  } else if (bodyObj != null) {
    py =
      `import requests\n\n` +
      `response = requests.${pyMethod}(\n` +
      `    '${url}',\n` +
      `    json=${JSON.stringify(bodyObj, null, 4)}\n` +
      `)\n` +
      `print(response.json())`;
  } else {
    py =
      `import requests\n\n` +
      `response = requests.${pyMethod}('${url}')\n` +
      `print(response.json())`;
  }

  return { curl, javascript: js, python: py };
}

class ApiDetailCard extends HTMLElement {
  /** Observe attribute changes and re-render automatically. */
  static get observedAttributes() {
    return ['method', 'endpoint', 'title', 'description', 'theme'];
  }

  /** Private state. */
  #config = null;
  #themeQuery = null;
  #themeListener = null;
  #rendered = false;
  #copyResetTimers = new WeakMap();

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    // Render the static template (developer-controlled content; safe to use innerHTML).
    this.shadowRoot.innerHTML = TEMPLATE;

    // Listen for system theme changes. Only auto mode actually consumes this,
    // but registering it uniformly keeps the lifecycle simple.
    this.#themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.#themeListener = () => {
      if (this.getAttribute('theme') === 'auto' && this.#rendered) {
        this.#update();
      }
    };
    if (this.#themeQuery.addEventListener) {
      this.#themeQuery.addEventListener('change', this.#themeListener);
    } else if (this.#themeQuery.addListener) {
      // Legacy API fallback for older Safari.
      this.#themeQuery.addListener(this.#themeListener);
    }

    // Single delegated event listeners to avoid duplicate bindings.
    this.shadowRoot.addEventListener('click', this.#onClick);
    this.shadowRoot.addEventListener('keydown', this.#onKeydown);

    this.#update();
    this.#rendered = true;
  }

  disconnectedCallback() {
    if (this.#themeQuery && this.#themeListener) {
      if (this.#themeQuery.removeEventListener) {
        this.#themeQuery.removeEventListener('change', this.#themeListener);
      } else if (this.#themeQuery.removeListener) {
        this.#themeQuery.removeListener(this.#themeListener);
      }
    }
    // The shadow DOM is released together with the host element, so no
    // additional removeEventListener calls are required here.
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    if (this.#rendered) this.#update();
  }

  /**
   * Pass a full configuration via a JavaScript property.
   * Reassigning this property triggers an automatic re-render.
   */
  set config(value) {
    this.#config = value && typeof value === 'object' ? value : null;
    if (this.#rendered) this.#update();
  }

  get config() {
    return this.#config;
  }

  // ============================ Event handlers ============================

  #onClick = (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;

    const action = target.dataset.action;
    switch (action) {
      case 'toggle-section':
        this.#toggleSection(target);
        break;
      case 'select-tab':
        this.#selectTab(target.dataset.tab);
        break;
      case 'copy-code':
        this.#copyCode(target);
        break;
      default:
        break;
    }
  };

  #onKeydown = (event) => {
    // Arrow-key navigation between tabs.
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const tabEl = event.target.closest('[role="tab"]');
    if (!tabEl) return;

    event.preventDefault();
    const tabs = Array.from(this.shadowRoot.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) return;

    const currentIndex = tabs.indexOf(tabEl);
    const nextIndex =
      event.key === 'ArrowRight'
        ? (currentIndex + 1) % tabs.length
        : (currentIndex - 1 + tabs.length) % tabs.length;
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  };

  #toggleSection(toggleBtn) {
    const section = toggleBtn.dataset.section;
    const content = this.shadowRoot.querySelector(
      `[data-section-content="${section}"]`
    );
    if (!content) return;
    const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!expanded));
    content.hidden = expanded;
  }

  #selectTab(name) {
    if (!name) return;
    const tabs = this.shadowRoot.querySelectorAll('[role="tab"]');
    const panels = this.shadowRoot.querySelectorAll('[role="tabpanel"]');

    tabs.forEach((tab) => {
      const selected = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.tabContent !== name;
    });
  }

  async #copyCode(button) {
    const lang = button.dataset.lang;
    const panel = this.shadowRoot.querySelector(
      `[data-tab-content="${lang}"]`
    );
    const codeEl = panel ? panel.querySelector('code') : null;
    const text = codeEl ? codeEl.textContent || '' : '';

    if (!text) return;

    const ok = await copyText(text);
    const original = button.textContent;
    button.textContent = ok ? 'Copied' : 'Failed';
    button.dataset.state = ok ? 'copied' : 'failed';
    button.disabled = true;

    // Clear any pending reset timer from a previous click.
    const prev = this.#copyResetTimers.get(button);
    if (prev) clearTimeout(prev);
    const timer = setTimeout(() => {
      button.textContent = original;
      delete button.dataset.state;
      button.disabled = false;
      this.#copyResetTimers.delete(button);
    }, 1500);
    this.#copyResetTimers.set(button, timer);
  }

  // ============================ Config merging & rendering ============================

  #resolveConfig() {
    const attr = (name) => this.getAttribute(name);
    const cfg = this.#config && typeof this.#config === 'object' ? this.#config : {};

    const method = String(
      cfg.method ?? attr('method') ?? 'GET'
    ).toUpperCase();

    const endpoint = String(cfg.endpoint ?? attr('endpoint') ?? '');

    const title = cfg.title ?? attr('title') ?? '';
    const description = cfg.description ?? attr('description') ?? '';

    const parameters = Array.isArray(cfg.parameters) ? cfg.parameters : null;
    const requestExample =
      'requestExample' in cfg ? cfg.requestExample : undefined;
    const responseExample =
      'responseExample' in cfg ? cfg.responseExample : undefined;

    // Request body content type. Defaults to JSON for backwards compatibility;
    // set to "application/x-www-form-urlencoded" for OAuth-style endpoints.
    const rawContentType =
      cfg.requestContentType ?? attr('request-content-type') ?? 'application/json';
    const requestContentType = String(rawContentType).toLowerCase().trim();

    // codeExamples: when not supplied, auto-generate from method/endpoint/requestExample.
    let codeExamples = cfg.codeExamples;
    if (
      !codeExamples ||
      typeof codeExamples !== 'object' ||
      (!codeExamples.curl && !codeExamples.javascript && !codeExamples.python)
    ) {
      codeExamples = buildDefaultCodeExamples({
        method,
        endpoint,
        requestExample,
        requestContentType,
      });
    } else {
      // Fill in any missing entries so tabs never render empty.
      const defaults = buildDefaultCodeExamples({
        method,
        endpoint,
        requestExample,
        requestContentType,
      });
      codeExamples = {
        curl: codeExamples.curl ?? defaults.curl,
        javascript: codeExamples.javascript ?? defaults.javascript,
        python: codeExamples.python ?? defaults.python,
      };
    }

    return {
      method,
      endpoint,
      title: title || '',
      description: description || '',
      parameters,
      requestExample,
      requestContentType,
      responseExample,
      codeExamples,
    };
  }

  #update() {
    const config = this.#resolveConfig();
    const root = this.shadowRoot;

    // ---- Title ----
    const titleEl = root.querySelector('[data-title]');
    if (titleEl) {
      const hasTitle = !!config.title;
      titleEl.textContent = hasTitle ? config.title : '';
      titleEl.hidden = !hasTitle;
    }

    // ---- Description ----
    const descEl = root.querySelector('[data-description]');
    if (descEl) {
      const hasDesc = !!config.description;
      descEl.textContent = hasDesc ? config.description : '';
      descEl.hidden = !hasDesc;
    }

    // ---- HTTP Method badge ----
    const methodEl = root.querySelector('[data-method]');
    if (methodEl) {
      methodEl.textContent = config.method;
      const colors = METHOD_COLORS[config.method] || METHOD_COLORS.GET;
      methodEl.style.background = colors.bg;
      methodEl.style.color = colors.fg;
      methodEl.style.borderColor = colors.border;
    }

    // ---- Endpoint ----
    const endpointEl = root.querySelector('[data-endpoint]');
    if (endpointEl) {
      endpointEl.textContent = config.endpoint || '';
    }

    // ---- Parameters ----
    const paramsSection = root.querySelector('[data-params-section]');
    const paramsList = root.querySelector('[data-params-list]');
    if (paramsSection && paramsList) {
      if (Array.isArray(config.parameters) && config.parameters.length > 0) {
        // Clear (this is the developer-controlled template, no user data, safe).
        paramsList.replaceChildren();
        config.parameters.forEach((param) => {
          const node = this.#buildParamRow(param);
          if (node) paramsList.appendChild(node);
        });
        paramsSection.hidden = false;
      } else {
        paramsSection.hidden = true;
      }
    }

    // ---- Request Body ----
    const requestSection = root.querySelector('[data-request-section]');
    const requestEl = root.querySelector('[data-request-example]');
    if (requestSection && requestEl) {
      if (config.requestExample !== undefined && config.requestExample !== null) {
        if (
          config.requestContentType === 'application/x-www-form-urlencoded' &&
          typeof config.requestExample === 'object'
        ) {
          // Render form bodies as readable `key=value` lines, one per field.
          requestEl.textContent = formatFormBodyForDisplay(config.requestExample);
        } else {
          requestEl.textContent = this.#safeStringify(config.requestExample);
        }
        requestSection.hidden = false;
      } else {
        requestSection.hidden = true;
      }
    }

    // ---- Response ----
    const responseSection = root.querySelector('[data-response-section]');
    const responseEl = root.querySelector('[data-response-example]');
    if (responseSection && responseEl) {
      if (config.responseExample !== undefined && config.responseExample !== null) {
        responseEl.textContent = this.#safeStringify(config.responseExample);
        responseSection.hidden = false;
      } else {
        responseSection.hidden = true;
      }
    }

    // ---- Code tabs ----
    const codeSection = root.querySelector('[data-code-section]');
    if (codeSection) {
      const langs = ['curl', 'javascript', 'python'];
      let hasAny = false;
      langs.forEach((lang) => {
        const panel = root.querySelector(`[data-tab-content="${lang}"]`);
        const codeEl = panel ? panel.querySelector('code') : null;
        const text = config.codeExamples[lang] || '';
        if (codeEl) codeEl.textContent = text;
        if (text) hasAny = true;
      });
      codeSection.hidden = !hasAny;

      // Reset to the first non-empty tab.
      if (hasAny) {
        const firstNonEmpty = langs.find(
          (l) => (config.codeExamples[l] || '').length > 0
        );
        if (firstNonEmpty) this.#selectTab(firstNonEmpty);
      }
    }
  }

  /**
   * Safe JSON serialization. Returns a placeholder string for circular
   * references or otherwise non-serializable input.
   */
  #safeStringify(value) {
    try {
      return JSON.stringify(value, null, 2);
    } catch (_) {
      try {
        return String(value);
      } catch (_) {
        return '[Unserializable value]';
      }
    }
  }

  /**
   * Builds a single parameter row. All content is written via textContent
   * to avoid XSS.
   */
  #buildParamRow(param) {
    if (!param || typeof param !== 'object') return null;
    const name = param.name;
    if (!name || typeof name !== 'string') return null;

    const row = document.createElement('div');
    row.className = 'param-row';
    row.setAttribute('role', 'listitem');

    const header = document.createElement('div');
    header.className = 'param-header';

    const nameEl = document.createElement('span');
    nameEl.className = 'param-name';
    nameEl.textContent = name;
    header.appendChild(nameEl);

    if (param.type != null) {
      const typeEl = document.createElement('span');
      typeEl.className = 'param-type';
      typeEl.textContent = String(param.type);
      header.appendChild(typeEl);
    }

    if (param.required) {
      const reqEl = document.createElement('span');
      reqEl.className = 'param-required';
      reqEl.textContent = 'required';
      header.appendChild(reqEl);
    }

    row.appendChild(header);

    if (param.description != null) {
      const descEl = document.createElement('p');
      descEl.className = 'param-description';
      descEl.textContent = String(param.description);
      row.appendChild(descEl);
    }

    return row;
  }
}

// Register the custom element.
if (!customElements.get('api-detail-card')) {
  customElements.define('api-detail-card', ApiDetailCard);
}

export { ApiDetailCard };