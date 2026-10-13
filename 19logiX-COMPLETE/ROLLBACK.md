# Rollback

Before deployment, download the complete current live directory, including hidden rules and private configuration, to a protected location outside `public_html`. Keep account-specific SSL, PHP, mail and DNS settings recorded separately. The original uploaded archive is also preserved in the build workspace at `rollback/original.zip`; it is not included in the public or source release ZIP. It may differ from the current live site.

If the release must be reverted:

1. Save any new server configuration privately and identify the exact domain document root. This site has no application database to migrate.
2. Restore the pre-deployment backup into that document root, preserving unrelated applications and hosting-managed files. Restore its `.htaccess` and appropriate private API configuration with restrictive permissions.
3. Remove release-only public pages/assets that were absent from the backup, so the restored site does not contain a mixture of both versions. Do not remove another application's files.
4. Clear host/CDN/browser caches. Check the root, navigation, SSL redirect, contact form and API against the backup's known behavior. Reverting files does not retract previously delivered emails or remove search-engine caches.
5. Keep failed-release logs private for diagnosis. Do not leave ZIPs, copied secret files, audits or rollback folders under the public document root.

The supplied original site contains the historical content and defects documented in the source audit. A rollback restores that state; it does not make those claims current or correct. Prefer fixing a small configuration issue in the new release when practical.
