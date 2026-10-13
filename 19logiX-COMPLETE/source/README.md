# 19logiX website — finished source

Static HTML, CSS and JavaScript with PHP APIs for Namecheap/cPanel. The generated website is in `public/`. Production needs no Node process, database or build step.

**Upload only the contents of the deployment ZIP to the domain document root. Do not upload this entire source archive.** Read `docs/DEPLOYMENT.md` before publishing. No production Gemini key is included. External AI generation and inbox delivery require owner configuration and live verification.

## Included

- 15 pages, including four substantial case studies and one separate research page.
- Five AI service pillars, current leadership, preserved original logo and genuine supplied CTO image.
- Responsive navigation, accessible assistant, service/case enquiry context, retained EmailJS integration and explicit-consent PHP transcript sharing.
- Canonical content, page generator, reproducible QA scripts and actual test reports/screenshots.

## Editing

Edit `tools/content.py` for company/service/case facts and `tools/build.py` for shared templates and page composition. Run `python3 tools/build.py` from this directory. It generates the HTML, both public/server knowledge JSON files, sitemap, `llms.txt`, manifest and QA page manifest. Edit shared styles, browser behavior and PHP directly in `public/assets/` and `public/api/`.

The output is ordinary readable source. Do not edit generated pages or knowledge JSON independently: a rebuild overwrites them. Bump the CSS/JS version string in the generator when shipping later updates. Update the build date and sitemap dates when appropriate.

## Local development and verification

Use Python 3, Node 22+, Chromium and PHP 8.1+ with cURL, mbstring and OpenSSL. Development-only dependencies are listed in `package.json`; run `npm install` if rerunning browser/performance tests. They are not needed on Namecheap.

From the source directory:

```sh
python3 tools/build.py
python3 tools/qa_static.py
node --check public/assets/js/main.js
node --check public/assets/js/ai-agent.js
php -l public/api/config.php
php -l public/api/common.php
php -l public/api/chat.php
php -l public/api/conversation-email.php
mkdir -p qa/tmp
php -d sendmail_path=/bin/false -d sys_temp_dir="$PWD/qa/tmp" -S 127.0.0.1:8081 -t public tools/router.php
```

In a separate terminal, run `node tools/qa_browser.cjs` and `node tools/qa_resilience.cjs`. These assume `/usr/bin/chromium`; adjust the executable path for your machine. The first script intercepts EmailJS and never sends an external email. Keep the development server's mail transport disabled as shown. Do not point these fixtures at production. The router is a loopback development adapter; Apache `.htaccess` behavior must be tested separately on hosting.

For API fixtures, use a second terminal/server and a fresh test-only temporary directory:

```sh
mkdir -p qa/api-tmp qa/mail-capture
chmod +x tools/capture-mail.py
php -d sendmail_path="$PWD/tools/capture-mail.py" -d sys_temp_dir="$PWD/qa/api-tmp" -S 127.0.0.1:8082 -t public tools/router.php
```

Then run `python3 tools/qa_api.py`. The mail fixture saves synthetic messages locally. It sends nothing externally. The suite intentionally exhausts rate limits; for a repeat, stop its server and select a new empty test temporary directory. Never delete production rate-limit data to make a test pass.

Lighthouse was run against the local development server with Chromium and Lighthouse 12.8.2. See `docs/QA_REPORT.md` for measured results and limitations. `qa/` contains the report JSON and selected visual evidence, not production analytics.

## Documents

`DEPLOYMENT.md`, `QA_REPORT.md`, `CHANGELOG.md`, `CONTENT_VERIFICATION.md`, `ROLLBACK.md` and the source audit are under `docs/`. Fonts and the EmailJS SDK retain their license files in the public assets. Internal reports, test dependencies, test mail, credentials and the old site do not belong in `public_html`.
