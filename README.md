# api-detail-card

A small, framework-free Web Component for embedding API documentation cards
on any static site. Drop in a single `<script type="module">` and a
`<api-detail-card>` element and you're done — no build step, no dependencies,
no React/Vue/Svelte.

## Features

- **Zero dependencies** — pure native Web Components + Shadow DOM.
- **Configurable via HTML attributes** *or* a JavaScript `config` property.
- **Light / Dark / Auto** themes (auto follows `prefers-color-scheme`).
- **Auto-generated** cURL / JavaScript / Python code samples.
- **Three code tabs** with per-tab **Copy** buttons (with fallback).
- **Collapsible** parameter / request / response sections.
- **Responsive** — multi-column parameters collapse to a single column on
  narrow screens.
- **Accessible** — `role="tablist"` / `role="tab"` / `role="tabpanel"`,
  `aria-expanded` on toggles, arrow-key tab navigation.
- **XSS-safe** — all user-supplied strings are written with `textContent`;
  `innerHTML` is only used for the static, developer-controlled template.
- **CSS-variable driven** — every visual aspect is themable from the host
  page.

## Installation

```html
<script type="module" src="./api-detail-card.js"></script>
```

That's it. You can host the file anywhere — drop it next to your HTML, point
at a CDN, copy/paste into your static site generator, etc.

## Quick start

```html
<api-detail-card
  method="POST"
  endpoint="/v1/chat/completions"
  title="Create chat completion"
  description="Creates a model response for the given chat conversation."
></api-detail-card>
```

Or set a full configuration via JavaScript:

```js
const card = document.querySelector('api-detail-card');

card.config = {
  method: 'POST',
  endpoint: '/v1/chat/completions',
  title: 'Create chat completion',
  description: 'Creates a model response for the given chat conversation.',
  parameters: [
    { name: 'model', type: 'string', required: true,  description: 'The model to use.' },
    { name: 'messages', type: 'array', required: true, description: 'The conversation messages.' },
    { name: 'temperature', type: 'number', required: false, description: 'Controls randomness.' },
  ],
  requestExample: {
    model: 'example-model',
    messages: [{ role: 'user', content: 'Hello' }],
  },
  responseExample: {
    id: 'chatcmpl_123',
    object: 'chat.completion',
    choices: [{ message: { role: 'assistant', content: 'Hello!' } }],
  },
  // Optional — if omitted, the component will auto-generate samples from
  // method, endpoint, and requestExample.
  codeExamples: {
    curl: '...',
    javascript: '...',
    python: '...',
  },
};
```

Reassigning `card.config = ...` triggers an automatic re-render.

## Attributes

| Attribute     | Type    | Default  | Description                                                              |
| ------------- | ------- | -------- | ------------------------------------------------------------------------ |
| `method`      | string  | `GET`    | HTTP method. Case-insensitive. Drives the badge color.                   |
| `endpoint`    | string  | `''`     | API path (e.g. `/v1/users/{id}`).                                       |
| `title`       | string  | `''`     | Card title. Hidden if empty.                                             |
| `description` | string  | `''`     | Short description under the title. Hidden if empty.                     |
| `theme`       | string  | `light`  | One of `light`, `dark`, `auto`. `auto` follows `prefers-color-scheme`. |

The `config` property always takes precedence over HTML attributes when both
are present.

### Form-encoded requests (OAuth, OIDC, etc.)

Some endpoints — most notably OAuth 2.0 token endpoints such as Microsoft
identity platform or Keycloak — expect an
`application/x-www-form-urlencoded` body instead of JSON. Set
`requestContentType` to render and generate code in the correct format:

```js
card.config = {
  method: 'POST',
  endpoint: '/{tenant-id}/oauth2/v2.0/token',
  title: 'Get access token',
  description: 'OAuth 2.0 client credentials flow.',
  requestContentType: 'application/x-www-form-urlencoded',
  parameters: [
    { name: 'client_id',     type: 'string', required: true, description: 'App client ID.' },
    { name: 'scope',         type: 'string', required: true, description: 'Requested scope.' },
    { name: 'client_secret', type: 'string', required: true, description: 'App client secret.' },
    { name: 'grant_type',    type: 'string', required: true, description: 'OAuth grant type.' },
  ],
  requestExample: {
    client_id: '••••••',
    scope: 'https://graph.microsoft.com/.default',
    client_secret: '••••••',
    grant_type: 'client_credentials',
  },
  responseExample: {
    token_type: 'Bearer',
    expires_in: 3599,
    access_token: 'eyJ0eXAiOiJKV1QiLCJhbGciOi...',
  },
};
```

With `requestContentType: "application/x-www-form-urlencoded"` the component
will:

- Render the request body as `key=value` lines.
- Generate cURL using `--data-urlencode 'key=value'` per field.
- Generate JavaScript using `URLSearchParams` + `'Content-Type': 'application/x-www-form-urlencoded'`.
- Generate Python `requests` using `data={...}` (not `json=...`).

See the **6. `application/x-www-form-urlencoded` body** section in
`example.html` for a live, complete example.

### XML request and response

XML-based APIs (SOAP, RSS, classic CRUD services) are supported by setting
the content type to `application/xml` (or `text/xml`). Pass the XML body as
a string in `requestExample` / `responseExample`:

```js
card.config = {
  method: 'POST',
  endpoint: '/api/v1/orders',
  title: 'Create an order',
  requestContentType: 'application/xml',
  responseContentType: 'application/xml',
  requestExample: `<?xml version="1.0" encoding="UTF-8"?>
<order>
  <customer>Ada Lovelace</customer>
</order>`,
  responseExample: `<?xml version="1.0" encoding="UTF-8"?>
<orderConfirmation>
  <orderId>ord_12345</orderId>
  <status>confirmed</status>
</orderConfirmation>`,
};
```

With XML the auto-generated samples set the `Content-Type: application/xml`
header and read the response with `response.text` (instead of `.json()`).
When a body string starts with `<`, `responseContentType` is auto-detected
as XML even if not set explicitly.

See the **7. `application/xml` request and response** section in
`example.html` for a live, complete example.

### Format badges

Both the Request Body and Response panels display a small format badge in
their top-right corner, in the same position as the cURL tab's Copy button.
Each format uses a distinct color in both light and dark themes:

| Format | Label | Light theme         | Dark theme                 |
| ------ | ----- | ------------------- | -------------------------- |
| JSON   | JSON  | Blue (`#1d4ed8`)    | Brighter blue on translucent |
| XML    | XML   | Orange (`#9a3412`)  | Brighter orange on translucent |
| Form   | FORM  | Green (`#166534`)   | Brighter green on translucent |
| Text   | TEXT  | Neutral gray        | Lighter gray on translucent  |

## Configuration object

```ts
type Config = {
  method?: string;                            // HTTP method
  endpoint?: string;                          // URL path
  title?: string;                             // Card title
  description?: string;                       // Card subtitle
  parameters?: Array<{
    name: string;                             // Parameter name (required)
    type?: string;                            // e.g. "string", "number", "array"
    required?: boolean;                       // Adds a "required" badge
    description?: string;                     // Help text
  }>;
  requestContentType?: string;                // Defaults to "application/json".
                                              // Set to "application/x-www-form-urlencoded"
                                              // for OAuth-style endpoints; the body
                                              // will then be rendered as key=value lines
                                              // and code samples use --data-urlencode /
                                              // URLSearchParams / requests data=.
                                              // Set to "application/xml" / "text/xml"
                                              // for XML endpoints.
  responseContentType?: string;               // Same set of values as
                                              // requestContentType, for the response.
                                              // Auto-detects application/xml when
                                              // responseExample is an XML-looking string.
  requestExample?: unknown;                   // Rendered as JSON (or as key=value
                                              // when requestContentType is form-urlencoded,
                                              // or as raw text when it's XML)
  responseExample?: unknown;                  // Same logic as requestExample.
  codeExamples?: {
    curl?: string;
    javascript?: string;
    python?: string;
  };
};
```

If `codeExamples` is omitted (or every entry is empty), the component will
generate sensible defaults from `method`, `endpoint`, and `requestExample`.

If `parameters`, `requestExample`, or `responseExample` are missing, their
sections are hidden entirely — no empty headers, no `undefined` text.

## Themes

```html
<api-detail-card theme="light"></api-detail-card>
<api-detail-card theme="dark"></api-detail-card>
<api-detail-card theme="auto"></api-detail-card>
```

`auto` listens to `prefers-color-scheme` and updates live when the user
changes their system appearance.

### Customizing with CSS variables

The card reads from these custom properties; override them on the element
from your host page:

```css
api-detail-card {
  --api-card-bg: #ffffff;
  --api-card-text: #1f2328;
  --api-card-muted: #57606a;
  --api-card-border: #d0d7de;
  --api-card-radius: 10px;
  --api-card-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  --api-card-accent: #0969da;
  --api-card-code-bg: #f6f8fa;
  --api-card-font-family: -apple-system, BlinkMacSystemFont, sans-serif;
  --api-card-code-font-family: ui-monospace, SFMono-Regular, monospace;
}
```

Dark-theme overrides are baked in for `theme="dark"` and `theme="auto"` in
the shadow stylesheet — only override them if you want a non-default look.

## Method badge colors

| Method            | Color  |
| ----------------- | ------ |
| `GET`             | Green  |
| `POST`            | Blue   |
| `PUT` / `PATCH`   | Orange |
| `DELETE`          | Red    |

Unknown methods fall back to the `GET` palette.

## Accessibility

- Collapsible sections use real `<button>` elements with `aria-expanded`.
- Code examples use `role="tablist"`, `role="tab"`, `role="tabpanel"`.
- Tab navigation supports <kbd>←</kbd> / <kbd>→</kbd> arrow keys.
- Copy buttons have descriptive `aria-label`s.
- All focusable elements show a visible focus ring via `:focus-visible`.

## Security

- The static template is the only thing written via `innerHTML`, and it
  contains no user input — only markup, CSS, and empty slots.
- All dynamic content (title, description, endpoint, parameter name/type/
  description, JSON examples, code blocks) is written via `textContent` /
  DOM APIs that escape HTML.
- Don't paste raw HTML into `description` or `codeExamples.*` and expect
  it to render — it'll show as text, which is the safe behavior.

## Files

```text
api_info_card/
├── api-detail-card.js   # The component (single file, ~15 KB)
├── example.html         # Self-contained demo page
└── README.md            # This file
```

## Local preview

```bash
# Option A: open directly
open example.html      # macOS
xdg-open example.html  # Linux
start example.html     # Windows

# Option B: serve over HTTP (recommended; clipboard API
# needs a secure context, and some browsers treat file:// as one):
python3 -m http.server 8000
# then visit http://localhost:8000/example.html
```

## Browser support

Modern browsers with native Web Component support:

- Chrome / Edge 88+
- Firefox 86+
- Safari 14+

The component uses:

- Custom Elements v1
- Shadow DOM v1
- `matchMedia` with the `addEventListener('change', ...)` API (with a
  legacy `addListener` fallback)
- ES2020 syntax (`?.`, `??`, private fields)

If you need to support older browsers, run the file through your preferred
transpiler — but for most static sites today, no transpilation is needed.

## License

MIT.