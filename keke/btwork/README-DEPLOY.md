# Blessed Tea — Full-stack ordering, admin and wallet

This is the full-stack upgrade of the Blessed Tea prototype. It uses Express + PostgreSQL, server-side sessions, hashed passwords, server-side wallet transactions, and admin-only APIs.

## Free deployment overview

This configuration is designed to avoid a paid Render instance and a paid Render disk: Render Free Web Service + Supabase Free Postgres. Free plans have usage limits and are not a high-availability production setup. Payment-proof images are temporary in this configuration (see below).

## Deploy on Render

### 1. Create a Supabase project
Create a Supabase project on the Free plan and copy its **Session pooler** PostgreSQL connection string (port 5432). Use the Session pooler because Render web services may connect over IPv4. Paste the full connection string into Render as `DATABASE_URL`. Do not create a Render PostgreSQL database. The backend uses the PostgreSQL connection directly; it does not need a Supabase anon key or service-role key.

### 2. Create a Render Web Service
Create a **Web Service**, not a Static Site, connected to your `BLESSED-TEA` GitHub repository. Choose the **Free** instance type. Runtime: Node. Build command: `npm install`. Start command: `npm start`. Health check: `/api/health`. The included `render.yaml` is configured for the free web-service plan.

You can use the included `render.yaml` Blueprint to configure the web service. It does not create a Render database or paid persistent disk.

### 3. Set environment variables
Set these in Render → Web Service → Environment:
- `DATABASE_URL`: Supabase **Session pooler** connection string (port 5432), with your real database password inserted.
- `SESSION_SECRET`: a long random secret (at least 32 characters). Render Blueprint generates one automatically.
- `ADMIN_PHONE`: the dedicated admin mobile/login ID, e.g. your shop's admin number.
- `ADMIN_PASSWORD`: a new strong admin password of at least 10 characters.
- `ADMIN_NAME`: Blessed Tea Admin (optional).
- `UPLOAD_DIR`: `/tmp/payment-proofs` (the Blueprint sets this; temporary only on Render Free).

Do not commit `.env`, passwords, session secrets, database URLs, customer data or payment proofs to GitHub.

### 4. Free-tier file storage limitation
Render Free does not include a persistent disk. This free configuration stores uploaded payment-proof screenshots temporarily under `/tmp/payment-proofs`; files can disappear whenever the service restarts, sleeps, or redeploys. The database record remains, but its screenshot may no longer be available. Do not approve a top-up unless you can independently verify the payment in your GCash/Maya/QRPH merchant account. For durable proof-image storage, connect Supabase Storage or use a paid persistent disk. The rest of the app data (accounts, orders, wallet records, menu, promotions and sessions) is stored in Supabase Postgres.

### 5. Admin login
Open `/admin.html`. Sign in with `ADMIN_PHONE` and `ADMIN_PASSWORD`. There is no demo PIN. The server hashes the configured admin password with bcrypt. Change the admin password by changing the environment variable and redeploying, or use a future dedicated password-management workflow. Keep the password and database URL private.

### 6. Existing website / domain
A Render Static Site cannot run this backend. Create a Render **Web Service** from the same repository. The new service may have a different `onrender.com` URL. Once tested, point your custom domain to the Web Service and retire the old static site. Do not delete the old service until the new service is tested.

## What is shared centrally

- Customer accounts and hashed passwords
- Orders and order statuses
- Product availability
- Promotions and voucher codes
- Customer-service conversations
- Wallet top-ups and payment proof references
- Withdrawal requests and payout details
- Wallet balances and a transaction ledger
- Reward points and point transfers
- Loyalty stamps

## Wallet and payment safety

- Top-ups are pending until an admin reviews the reference and proof, then approves them.
- QRPH top-ups add a 2% service fee; only the requested top-up amount is credited to the wallet.
- Withdrawal requests reserve the requested amount immediately. Approval marks the payout request approved; rejection releases the reserved amount back to the wallet.
- Wallet payments are debited on the server in a database transaction. Rejected wallet-paid orders are refunded.
- One point is awarded per cup on completed orders paid with Wallet Balance. Points are not cash and cannot be withdrawn; they can be transferred between customer accounts.
- The customer-provided delivery location is stored with the order. Delivery fee is initially awaiting shop confirmation. Admin can set the fee on the order; if a customer already paid by wallet, collect the confirmed delivery fee separately until an additional server-side collection workflow is configured.
- QR codes are payment instructions only. This app does not automatically verify GCash, Maya or QRPH payments with the payment provider. Admin must independently verify payment in the provider app before approval.

## Important first-launch checks

1. Test customer registration and login on a phone.
2. Open `/admin.html` on a different device and verify the same account/order is visible.
3. Submit a small test top-up with a reference and screenshot; approve it from admin.
4. Test a withdrawal request and reject it to verify the reserved balance is released.
5. Test a Wallet Balance order, then reject it to verify refund.
6. Test a Wallet Balance order and mark it Completed to verify points and stamps.
7. Test order and product changes across devices.
8. Verify each QR code pays the intended merchant account.

## Security notes and known limits

- All persistent customer and transaction records are stored in PostgreSQL; browser `localStorage` is not the source of truth for accounts, orders, balances, requests, or promotions.
- Admin access is session-protected. Customer passwords are bcrypt-hashed and cannot be viewed by admins.
- Payment screenshots are stored on the server's persistent disk and served through an admin-authenticated endpoint.
- This starter implementation is not a regulated stored-value/e-money platform. Do not hold large customer balances or represent points as redeemable cash. Confirm applicable Philippine consumer, tax, privacy and payment-provider requirements before commercial launch.
- The app does not make actual payouts. Admin must process GCash/Maya/bank withdrawals manually after approval.
- Free Render web services can sleep after inactivity and may take a little time to wake. Supabase Free has plan limits and may pause inactive projects; check the current Supabase plan limits. Configure backups and monitoring as your shop grows.

## Legacy prototype data
The earlier Static Site stored accounts, orders, promo records and wallet requests in each browser's localStorage. Those records cannot safely become shared database records automatically, and the old prototype stored passwords in a form that should not be imported. Customers should create new accounts on the full-stack site. Keep the old site temporarily for reference, but do not use it to accept new payments once the new Web Service is live.

## Limited tumbler loyalty promotion
The customer homepage now displays a LIMITED ITEMS banner at the top of the order section and a seven-design tumbler gallery in the loyalty rewards section. Customers can select a tumbler design; the existing 10-completed-order stamp threshold is still required before redemption. The selected design is passed to the reward endpoint. Actual tumbler stock must be managed manually by the shop; the website currently labels the offer while stocks last but does not decrement physical inventory.

## Supabase connection details
In Supabase, open your project → Connect → Session pooler → copy the URI. Replace the password placeholder with your Supabase database password. If the password contains reserved URL characters such as `@`, `#`, `?`, `/`, or spaces, URL-encode those characters. In Render → Web Service → Environment, set `DATABASE_URL` to this URI. Keep it secret.

The Node backend uses the PostgreSQL `pg` driver and creates its required application tables when it starts. It connects directly to Supabase Postgres through the session pooler; a Supabase anon key or service-role key is not needed for this server-side database connection.
