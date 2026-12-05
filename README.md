# Registration for Balangir — deployment starter

This is a deployable Next.js + PostgreSQL starter. It is **not live** until the organiser supplies a verified Razorpay merchant account, configures secrets, deploys it, and tests the full payment flow.

## Payment design
- One unique Razorpay UPI QR is created per registration (`single_use`, fixed ₹5,000).
- The server listens for `qr_code.credited` and verifies the Razorpay webhook HMAC signature.
- Only a captured payment for the exact ₹5,000 amount updates a registration to `PAID`.
- Receipt page is inaccessible until the registration is marked paid.
- Razorpay QR Codes API access may need to be enabled for the merchant account. See https://razorpay.com/docs/payments/qr-codes/

## Requirements
- Node.js 20+
- PostgreSQL database
- Razorpay merchant account with UPI QR Codes API enabled
- Cloud host supporting Next.js and environment variables (e.g. Vercel + managed PostgreSQL)

## Setup
1. Copy `.env.example` to `.env` and fill in the values. Never commit `.env`.
2. Generate a long random `SESSION_SECRET` (32+ chars).
3. Create an admin password hash using this command:
   `node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log('scrypt$'+s+'$'+c.scryptSync('YOUR_ADMIN_PASSWORD',s,32).toString('hex'))"`
   Put the output in `ADMIN_PASSWORD_HASH`. Replace YOUR_ADMIN_PASSWORD before running; do not share the password.
4. Install and initialise:
   `npm install`
   `npx prisma db push`
   `npm run dev`
5. In Razorpay Dashboard → Account & Settings → Webhooks, set the HTTPS webhook URL to:
   `https://YOUR_DOMAIN/api/webhooks/razorpay`
   Subscribe to `qr_code.credited`; use the exact same webhook secret as `RAZORPAY_WEBHOOK_SECRET`.
6. Test in Razorpay test mode first. Confirm a payment updates the record and only then exposes the receipt. Switch to live keys only after successful testing and merchant approval.
7. Deploy to your cloud host, attach a domain, enable HTTPS, configure environment variables, and run `npx prisma db push` against production database.

## Important production work before collecting real money
- Add the organiser's legal name, address, contact number/email, privacy notice, terms, cancellation/refund policy and grievance contact. Do not collect money until candidates can see who is collecting it and what ₹5,000 covers.
- Add rate limiting, bot protection, backups, monitoring, admin logout, admin password rotation, CSRF/origin protections, audit logs, and restricted admin exports.
- Add candidate email/mobile only if needed; this version does not collect contact details.
- Add a PDF library if you need a server-generated downloadable PDF. The receipt page can be printed and saved as PDF by the browser.
- Configure data retention and deletion rules. Candidate address and date of birth are personal data; restrict access and secure backups.
- Confirm applicable Indian tax, consumer, data-protection and registration rules with a qualified professional.

## Current limitations
- The admin table is a starter view, not a full search/export/edit console.
- Receipt is a print-friendly web page; use browser Print → Save as PDF.
- Razorpay QR Code feature availability is account-dependent and may require enablement.
- This project does not create a live website, merchant account, domain, or settlement bank connection on your behalf.
