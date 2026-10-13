# Namecheap/cPanel deployment

Release: October 13, 2026. Target: **https://19logix.com/** at the domain document root, typically `public_html`. This is a real static/PHP website. No Node hosting, database or npm installation is required on the server.

## 1. Back up and prepare

1. In cPanel File Manager, enable **Show Hidden Files**. Download a complete backup of the current domain document root, including `.htaccess` and privately configured API files. Store it outside `public_html`; protect any credentials in that backup.
2. Record the domain document root, PHP version, mail configuration and any account-specific hosting rules. If other applications share `public_html`, isolate their files rather than removing them.
3. Select PHP **8.1 or newer** (local testing used 8.4.26). Enable **curl**, **mbstring**, **openssl** and JSON support. Outbound HTTPS to `generativelanguage.googleapis.com` must be available. PHP needs a writable private temporary directory with file locking for rate limiting.
4. Install/verify the domain SSL certificate before enabling the HTTPS redirect. The supplied rules canonicalize HTTP and www to `https://19logix.com`. If the domain differs, update canonical content, sitemap, `.htaccess`, API allowed origins and EmailJS domain settings together before deployment.

## 2. Upload the clean release

1. Upload `19logiX_PREMIUM_AI_WEBSITE_FINAL.zip` and extract **its contents directly into the domain document root**. `index.html`, `.htaccess`, `assets/` and `api/` should be directly inside `public_html`, without another enclosing folder.
2. Replace this site's old public files after backing them up. Do not merely merge the new pages with old leadership images, old project pages, audit reports, ZIPs or backup copies. Avoid deleting unrelated applications or hosting-managed directories such as `.well-known`.
3. Retain both `.htaccess` files. Normal permissions are directories **755** and public files **644**. A configured secret should be **600** where the PHP account can read it; use the most restrictive owner/group permissions your host supports. Never use 777.
4. Remove the uploaded deployment ZIP from the public directory after extraction. Keep the source archive, guides, screenshots and backups outside the live document root.

## 3. Connect Gemini privately

No production key is included. Company FAQ answers work from website facts without a key; general AI questions show a truthful unavailable message until configured.

Preferred: configure `GEMINI_API_KEY` in the hosting account's private PHP environment. Do not put it in HTML, JavaScript, public JSON, screenshots or this archive.

If private environment settings are unavailable, copy `api/gemini-secret.php.example` to `api/gemini-secret.php` **on the server only**, and replace the empty string with the real key using the cPanel editor:

```php
<?php
return 'YOUR_REAL_KEY_ENTERED_PRIVATELY_ON_THE_SERVER';
```

The API `.htaccess` denies direct access to this file and configuration helpers. Verify denial before using real credentials. Do not include the configured secret in future deploy ZIPs or commit it to source control.

The current default is `gemini-2.5-flash`, with the inherited allowlist in `api/config.php`. The alternate listed model is tried only for a model-not-found (404) response. **Current model availability, free quota and billing were not verified with a credential.** Check the models and quota available to your Google project before selecting `GEMINI_MODEL`. Use a provider-confirmed model and update the allowlist deliberately if needed. This code does not enable billing or guarantee free usage. Default limits are 24 API chat requests/hour per source IP and 800 output tokens/request; browser answers to known company questions need no model call.

## 4. Verify both email channels

### Contact form: existing EmailJS account

The existing public configuration is preserved:

| Setting | Existing value |
|---|---|
| Public key | `Go-vtUf71j3PA33qf` |
| Service | `service_p0bsyob` |
| Team template | `template_o30ufj9` |
| Visitor confirmation template | `template_x2allpa` |

In the EmailJS dashboard, confirm service connectivity, domain restrictions for `https://19logix.com`, quota and template recipients. These IDs are public browser integration identifiers, not server secrets. Keep the team recipient fixed in the admin template. Confirm that the auto-reply recipient uses the submitted email field.

Preserved form variables include `from_name`, `from_email`, `name`, `email`, `phone`, `company`, `subject`, `message`, `budget` and `timeline`. Additional fields are `service_name`, `case_study` and `consent`. The admin form's `subject` contains the stable service ID; `service_name` contains its readable title. Update the existing admin template to display `service_name` if desired. There is no public attachment upload because the old source did not provide secure server-side upload handling.

### Assistant brief: PHP mail

PHP `mail()` sends only after explicit consent to the fixed recipient **hello@19logix.com**, from **no-reply@19logix.com**, with the visitor's validated email as Reply-To. Confirm that the hosting account permits this sender and mail transport. Use cPanel Email Deliverability to review SPF/DKIM and mail routing. A successful `mail()` result proves transport acceptance, not final inbox delivery.

After configuration, submit one deliberate test enquiry and one consented assistant brief using your own test address. Check the team inbox, visitor confirmation, spam folders, received transcript and Reply-To. **No real email was sent or received during the build.** EmailJS success was simulated; PHP success was checked against a local capture transport.

## 5. Check hosting rules and launch

- Confirm `/`, all navigation pages, four case studies and the research page load. Open a nonexistent URL and check that the branded error page returns **HTTP 404**.
- Verify HTTP→HTTPS, www→apex and explicit `/index.html` redirects without loops. `.htaccess` assumes Apache-compatible rewrite/access-control support and `AllowOverride`; these rules were inspected but not executed by an Apache server in this workspace. If hosting returns 500, inspect cPanel error logs for the specific unsupported directive before changing rules. Keep private-file protection intact.
- Confirm direct requests to `/api/config.php`, `/api/common.php`, `/api/gemini-secret.php`, `/api/gemini-secret.php.example` and `/api/site-knowledge.json` are forbidden/unavailable. Directory listings and public backup files must also be blocked. Public `assets/data/company.json` intentionally contains only website facts.
- Inspect response headers for CSP, nosniff, Referrer-Policy, compression and static caching. The CSP permits the local site and `https://api.emailjs.com` for browser connections. The Gemini call is server-side. Fonts and the EmailJS SDK are hosted locally.
- Test the assistant on mobile: current CEO/CTO, cases, a general technical question, Escape/reset, consent cancellation and a deliberately consented brief. A general question should receive an `AI-generated` response when the key/model are valid. Do not count a company FAQ answer as proof of live Gemini.
- Complete the content checks in `CONTENT_VERIFICATION.md`, including permission to publish project work and result substantiation. Review the new privacy/terms text for the actual business before launch.
- Clear browser/host/CDN caches. If a CDN is used, account for the fact that API rate limits use the actual remote IP and deliberately ignore spoofable forwarded headers; configure trusted proxy handling before relying on individual visitor quotas.
- Inspect `robots.txt`, `sitemap.xml` and canonical tags. The sitemap has 14 indexable pages; 404 and API endpoints are excluded. Submit the sitemap in the owner's Google Search Console account after launch. No ranking/indexing guarantee is implied.

Keep `ROLLBACK.md` and the private pre-deployment backup available until these hosting checks pass.
