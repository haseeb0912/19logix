# Release changes — October 13, 2026

Created a clean replacement in `public/`; the original repository/archive were preserved. The baseline had ten pages and old portfolio/identity content. The replacement has fifteen pages, including five new substantive detail routes.

## Pages and design

Rebuilt Home, About, Services, Solutions, Portfolio, Industries, Contact, Privacy, Terms and 404. Added four case-study pages and a dedicated research page. Added a shared editorial layout, responsive navigation, visible keyboard focus, reduced-motion support, local Inter font and custom CSS/SVG system illustrations. Kept the original logo and genuine CTO image. CEO uses a deliberate initials card.

Removed outdated executive/project references, absent portrait links, unsupported social proof, unverified office/map claims and invented historical narrative from the public release. Current leadership and properly scoped PDF results agree across pages, structured data and assistant knowledge.

## Frontend and communication

`assets/js/main.js`: responsive keyboard navigation, canonical knowledge loading, validated service/case preselection, preserved EmailJS form/template contracts, consent and honeypot, duplicate-submit protection, separate auto-reply throttle, input-preserving errors and honest acceptance messaging.

`assets/js/ai-agent.js` and `assets/css/ai-agent.css`: responsive modal assistant, explicit keyboard focus loop, safe text rendering, starter questions, bounded session restoration, confirmed reset, copy/scroll controls, grounded company answers, real backend requests with timeout/quota/offline recovery, and reviewed/consented project-brief sharing. Retired widget caches are removed only within the widget's own storage namespace.

Removed the attachment field because the original supplied only browser validation, not secure server-side upload processing. No unsolicited email or tracking was introduced.

## PHP and hosting

Reworked `api/chat.php`, `api/conversation-email.php`, shared `api/common.php` and private `api/config.php`: typed JSON validation, size/history limits, strict origins, IP-based locked rate records, provider timeouts, server-only key, allowed-model configuration, no secret/transcript logging, fixed email recipient, Reply-To validation and strict boolean consent. The actual Google HTTPS endpoint is retained; no fake live-AI substitute is shipped.

Updated root/API `.htaccess`, HTTPS/canonical rules, private-file access restrictions, headers, caching, compression, 404 and directory protections. Hosting-specific operation remains a deployment verification item.

## Content and search

Added `tools/content.py` and `tools/build.py`; generated identical browser/server company knowledge, consistent JSON-LD entities, canonical/social metadata, an original branded Open Graph graphic, 14-route sitemap, robots rules and `llms.txt`. No rating/review schema or unsupported claim was introduced.

## QA fixes found during implementation

Fixed unsupported arrow glyph rendering with inline SVG, card/chat accessible-name mismatches, modal keyboard focus leaving the component, type-invalid API inputs, the contact auto-reply throttle interaction and disclosure of the contact service's request timestamp. Test evidence and limitations are recorded in `QA_REPORT.md`.
