# Source audit and build decisions

Inputs inspected: original 61-file ZIP (unchanged in `rollback/original.zip`), current master brief, and all eight pages of the portfolio PDF. The older `Pasted text(2).txt` mentioned in the brief was not supplied; it is not a prerequisite because the current brief and original code are available.

The baseline has ten static pages, four overlapping CSS files, three frontend scripts, a server-side Gemini gateway, and a consent-gated PHP transcript endpoint. Contact uses EmailJS sendForm and an optional auto-reply. Its public IDs and original field names are retained. No secret key is in the supplied archive. The original logo, favicon family and CTO photograph are genuine supplied assets; the CEO has no supplied photo.

Confirmed baseline defects: two missing former-executive portraits; four links to an absent founders anchor; obsolete portfolio, leadership and unsupported social proof across HTML, structured data and two independent chatbot knowledge layers; old privacy copy describing unimplemented careers and analytics features. Third-party maps were blocked in this test environment and the underlying physical-office claims are unverified.

Build strategy: separate clean `public/` release with reusable static-page generation from canonical public JSON, shared CSS and JavaScript, and hardened PHP APIs at their existing routes. No Node server, database or extra runtime is needed on Namecheap. Public source will exclude old audits, backups, unsupported testimonials and private configuration. Original sources remain outside the deployment.

Contact attachment handling is removed from the public form because the source only validates files in the browser; an authenticated, size/type-validating upload service was not provided. Text inquiry and EmailJS template contracts remain. Owners can arrange secure file exchange after the first inquiry. Unverified physical offices, hours and secondary branch phones will not be asserted. The existing primary contact number/WhatsApp target is preserved and flagged for ownership confirmation.

Verification approach: static link/content/schema checks, PHP/JS syntax, browser flows and every requested viewport, axe accessibility checks, measured local performance, isolated transport fixtures for success/error/rate-limit branches, and explicit separation of simulated delivery from live external service verification.
