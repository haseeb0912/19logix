# 19logiX — complete website download

The finished website is in **19logiX-COMPLETE/**.

## Download the full folder

On this branch, use the green **Code** button → **Download ZIP**. Extract the downloaded archive on your computer, then open **19logiX-COMPLETE/**.

- **public_html/** — all 48 deployable website files, including hidden `.htaccess` files.
- **source/** — editable source, page generator, QA scripts, screenshots and reports.
- **DEPLOYMENT.md** — exact Namecheap setup and configuration steps.
- **QA_REPORT.md** — actual checks and integration limitations.
- **CONTENT_VERIFICATION.md**, **CHANGELOG.md**, **ROLLBACK.md** — content review and maintenance notes.

A smaller ready-to-upload **19logiX-Website.zip** is also at the repository root. Its contents belong directly in the domain document root. Do not upload this entire repository or the source/reports folder to the public website.

The earlier user-uploaded `19logix old.zip` remains in repository history and on this branch for preservation. It is not the new website.

## Namecheap

Upload only the files **inside 19logiX-COMPLETE/public_html/**, or extract **19logiX-Website.zip** directly into the domain document root. Back up your existing website first. The new site needs PHP 8.1+ for its APIs; it needs no Node server or database.

Configure your Gemini key privately on the server. No key is included. Live Google model availability, actual email inbox delivery and Namecheap Apache configuration still need the owner-side checks described in the deployment guide. No website deployment or real email was performed during this build.

## Verification

15 pages; 924 static checks passed; 150 responsive layout checks; 36 PHP API checks; browser interaction, accessibility and resilience checks. Local Lighthouse performance: 99 mobile / 100 desktop. Full evidence and limitations are in the QA report.
