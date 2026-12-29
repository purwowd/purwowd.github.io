# 7ames.bond

Source for [7ames.bond](https://7ames.bond/) — static site served by GitHub Pages
(user site `purwowd.github.io` pointed at the `7ames.bond` custom domain).

No build step, no Jekyll, no dependencies. `.nojekyll` makes GitHub Pages serve
the files exactly as committed.

## Structure

```
index.html              Landing page (hero, dossier, arsenal, doctrine, bench, field notes, channel)
assets/                 CSS, JS, self-hosted fonts, logo + favicons, OG image
  boot.js               Head script: no-js → js, intro flag (CSP-safe, external)
  noise.svg             Film-grain texture (CSP-safe, external)
notes/                  Field Note articles
  _template.html        Copy this to publish a new note
.well-known/
  security.txt          Vulnerability disclosure contact (RFC 9116)
robots.txt
sitemap.xml
site.webmanifest
CNAME                   7ames.bond
.nojekyll
```

## Publish a new Field Note

1. Copy `notes/_template.html` to `notes/<slug>.html`.
2. Replace the title, `FN-xxx` number, date, subject, read time, lede, and body —
   and delete the robots `noindex` meta tag from the copy.
3. Add a matching card inside `.notes-grid` in `index.html` (search for
   `FIELD NOTE TEMPLATE`).
4. Add the URL to `sitemap.xml`.
5. Commit and push to `main`.

Keep every page CSP-safe (see below): no inline `<script>`, no `<style>` blocks,
no `style="..."` attributes. Use `data-d` / `data-i` for animation timing.

## Deployment

- GitHub Pages, branch `main`, root folder (legacy static build).
- Custom domain: `7ames.bond` (set by `CNAME`; HTTPS is enforced).
- HTTP, `www.7ames.bond`, and `purwowd.github.io` all redirect to `https://7ames.bond/`.

DNS records at the registrar:

| Type | Host | Value |
|------|------|-------|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `purwowd.github.io` |
| TXT | `_github-pages-challenge-purwowd` | token from GitHub Profile → Settings → Pages → Add a domain → `7ames.bond` |
| TXT | `@` | `v=spf1 -all` |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; sp=quarantine; adkim=s; aspf=s; rua=mailto:hello@7ames.bond; fo=1` |
| CAA | `@` | `0 issue "letsencrypt.org"` |

## Security hardening

- Every HTML page carries
  `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; worker-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">`
  and `<meta name="referrer" content="no-referrer">`.
- Scripts: `assets/boot.js` (head, synchronous) and `assets/main.js` (deferred).
  No inline JS; JSON-LD is a non-executable data block.
- Animation delays are `data-d="<delay>"` / `data-i="<index>"` attributes mapped to
  `--d` / `--i` custom properties in `assets/style.css`. `assets/main.js` only sets
  CSSOM properties (`element.style.x = ...`), which CSP does not block.
- GitHub Pages cannot send custom response headers, so HSTS, `X-Frame-Options` /
  `frame-ancestors`, `X-Content-Type-Options` and `Permissions-Policy` are not
  available without a CDN/proxy in front of the site.
- Domain verification (the TXT record above) prevents custom-domain takeover.
- `.well-known/security.txt` carries the vulnerability disclosure contact.
