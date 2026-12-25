# Deployment on Cloudflare

The site is built as plain files, and Cloudflare serves them. There is no server to maintain and nothing runs for a visitor, so there are no passwords or keys either. [Requests for static files are free](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/); a domain name is the only possible cost.

**The site is public after the first successful build**, including the CV and the phone number in it.

## 1. Connect the repository

1. Create a Cloudflare account and switch on two-factor authentication.
2. Open **Workers & Pages**, choose **Create application** and connect GitHub. Give Cloudflare access to **only this repository**.
3. Use these settings:

| Setting        | Value                         |
| -------------- | ----------------------------- |
| Name           | `portfolio`                   |
| Build command  | `npm run build:static`        |
| Deploy command | `npx wrangler@4.177.0 deploy` |

The name has to be the same as `name` in `wrangler.jsonc`.

## 2. Set the address

Under **Settings > Build > Build variables and secrets**, add `NEXT_PUBLIC_SITE_URL` with the address of the site: `https://`, no slash at the end. The free address is `https://portfolio.<your-subdomain>.workers.dev`; **Workers & Pages** shows the subdomain and lets you change it.

The address becomes part of the pages. A build without it stops with a message and publishes nothing, so if the first build started too early, add the address and run the build again.

Under **Settings > Build > Branch control**, switch off **Enable Preview Builds**. Only `main` is then built.

## 3. Check the result

- The home page, a demonstration and the CV open.
- `/sitemap.xml` shows the right address.
- An address that does not exist shows the site's own "not found" page.

## Using your own domain

The domain has to be managed by Cloudflare: register it there, or move its name servers.

1. In `wrangler.jsonc`, set `"workers_dev": false` and add `"routes": [{ "pattern": "example.com", "custom_domain": true }]` with your domain.
2. Change `NEXT_PUBLIC_SITE_URL` to the new address.
3. Merge the change into `main`. Cloudflare creates the DNS record and the certificate.
4. To send `www` to the main address, add a [redirect rule](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/).

## Updating and going back

Every merge into `main` publishes a new version. To return to an earlier one, open **Deployments**, choose the menu next to a version and select **Rollback**.

To take the site offline, disable its address under **Settings > Domains & Routes**. Set `"workers_dev": false` as well, because the next build would switch the free address on again.

## Trying it locally

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:4180 npm run build:static
npm run preview:static
node scripts/check-static.mjs http://localhost:4180
```

In PowerShell, set the address first with `$env:NEXT_PUBLIC_SITE_URL = "http://localhost:4180"`. If the preview reports that it cannot open a database file on Windows, the folder path is too long: add `-- --persist-to C:/Temp/portfolio` to the second command.

The last command compares every served file with the build and checks the security headers. GitHub Actions does the same for each pull request.
