# Quote email setup

Opening Request a Quote displays the form. Submitting Send Enquiry stores the request and its reference, then sends the sales notification to contact@potteroverseas.com. Replies go to the buyer. The sales inbox is fixed in lib/enquiry-mail.ts. SALES_EMAIL does not configure the sender.

## Enable delivery

1. In [Resend Domains](https://resend.com/domains), verify a domain you control using its [domain instructions](https://resend.com/docs/dashboard/domains/introduction). Preserve existing incoming mail records for the company inbox.
2. Create a [sending API key](https://resend.com/api-keys) for the verified domain. In the Vercel project settings, set RESEND_API_KEY privately and set MAIL_FROM to an authorised sender, for example `Potter Overseas <quotes@potteroverseas.com>` only after that domain is verified. Apply to Production. Keep both out of GitHub and client code.
3. Configure DATABASE_URL with the initialized PostgreSQL database and SITE_URL with the exact production HTTPS origin. Deploy again after changing [environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables). For local testing use the ignored .env.local file and restart the server. Git push alone does not transfer local secrets.
4. Submit a quote with a controlled buyer email. Match the reference in /admin, [Resend logs](https://resend.com/emails) and the sales inbox. Confirm that replying goes to the buyer. Check the separate receipt. Provider acceptance alone cannot confirm inbox delivery.

## Recover pending enquiries

Use the dashboard on the same database where the quote was originally saved. Local records do not move to Vercel automatically. In /admin open Enquiries, check the reference and choose Retry pending email for genuine requests after correcting the settings. Avoid retrying old test submissions. For uncertain delivery check the provider logs first, especially after the [24-hour idempotency window](https://resend.com/docs/dashboard/emails/idempotency-keys).

If sales is pending the buyer sees a direct email link and their saved reference. A failed buyer receipt does not reset a successful sales notification. There is one automatic retry for transient errors during submission. Remaining pending rows require a staff retry. If the provider accepted the email but it is absent from the inbox, check delivery, bounces, spam filtering and mailbox rules.
