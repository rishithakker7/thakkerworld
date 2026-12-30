# Thakker World — GoDaddy migration candidate

This is a local preview of the original website and its Shraddhakunj landing page. It is not yet approved for production.

## Local preview

Requires Node.js (no package installation needed).

```sh
npm test
npm run dev
```

Visit http://127.0.0.1:8789/ and http://127.0.0.1:8789/shraddhakunj/. Test both forms with dummy data. The preview simulates successful email delivery; it never sends email. The local server uses only port 8789 on loopback.

## Changes

- Original public resources preserved byte-for-byte, apart from the root homepage redirect (made relative so localhost and production both lead to the same nested landing page), the main enquiry markup (added missing field names, fixed duplicate IDs and label references) and JS (correct form field lookup). No visual redesign.
- Replacement Worker handles POST /shraddhakunj/contact.php; sends to both info@thakkerworld.com and pravin@thakkerworld.com, with the visitor email as Reply-To; preserves subject "Shraddha Kunj contact form", field values, original two-second thank-you redirect, and original failure message.
- Original PHP used do-not-reply@thetonic.in as From. Production must use an authorized, verified sender. The new Worker has no active email binding or From configured; it intentionally fails closed.
- Archive files, private logs and legacy PHP are not deployable; original archive stored separately.
- Source ZIP already lacked assets/favicon.png in the Shraddhakunj thank-you page and six images referenced by the root theme stylesheet. These existing omissions were not replaced with invented assets.

## Before publishing

1. User visually and functionally approves the local preview (desktop/mobile, main page, nested page, navigation, modal, both enquiry forms and thank-you page).
2. Verify actual mail delivery provider, sender identity, recipient mailbox/forwarder, and any service costs with owner. Verify both recipient addresses in Cloudflare Email Service (account-level destination addresses). Enable the approved Cloudflare Email Sending binding with its two-address allowlist and configure CONTACT_FROM with an authorized sender. Outbound sending does not require changing incoming mailbox MX records; sending-domain onboarding adds separate authentication/bounce records, including a DMARC record if absent, so review existing DNS before onboarding. Do not enable inbound routing until the mailbox migration is approved. Test a real enquiry only with approval, including error handling; never expose credentials in the repo.
3. Create a private repo under rishithakker7 only after approval; commit this project, not the original backup. Check the repo for secrets and run the tests.
4. Connect to Cloudflare Workers; check current Wrangler configuration with an official local dry run before deploying. Test preview deployment and all exact URLs before DNS change. Do not modify email records in this phase.
5. Only after deployment and a successful production test, cut over website DNS and verify both root and www, links and nested routes, HTTPS and email. Keep rollback until old hosting is safe to retire. Do not delete GoDaddy files or cancel the plan without a second approval.

## Automated checks

Six Node tests pass: URL routes, valid forms and escaped email body, legacy mobile field, invalid/oversized inputs, cross-origin protection and GET rejection, transport failures.
