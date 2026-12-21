BLESSED TEA ONLINE ORDERING WEBSITE — PROTOTYPE

Included:
- Responsive menu and shopping cart
- Pickup and delivery selection (delivery address required)
- Cash, GCash and Maya payment method selection
- Customer registration and login prototype
- Customer order history
- 10-stamp loyalty card: 1 stamp per order marked completed
- Choice of free milk tea or Blessed Tea tumbler after 10 stamps
- Demo admin order panel to complete/reject orders

HOW TO TEST:
1. Open index.html in a browser.
2. Create a customer account using a test mobile number and a dummy password.
3. Add drinks to cart and place an order.
4. Open the demo admin panel by pressing Alt + Shift + A. Demo PIN: 2468.
5. Mark the order completed. The customer account receives one stamp.
6. Repeat with 10 completed orders to unlock the reward options.

IMPORTANT BEFORE GOING LIVE:
This is a front-end prototype using browser localStorage. Accounts, passwords, orders, stamps and admin actions are stored only in that browser and are NOT secure, shared across devices, or suitable for real transactions. The demo PIN is visible in the JavaScript. Do not publish this as a production ordering system.

A production version needs:
- Secure backend authentication and database for customers, orders, stamps and redemptions
- Protected admin login and server-side role permissions
- Real order notifications and status updates
- Shop's GCash/Maya payment details and payment verification process
- Delivery coverage, delivery fees, operating hours and final menu prices
- Hosting with HTTPS and backups

SAMPLE PRICES:
The product prices in app.js are placeholders. Update them to the shop's approved prices before launch.

SEPARATE ADMIN PAGE:
- Open https://YOUR-SITE.onrender.com/admin.html
- Demo PIN: 2468
- Admin page reads btOrders and btUsers from browser localStorage.
- This is a prototype only. It will not show orders placed on other devices until a shared backend/database is implemented.

BRAND LOGO UPDATE:
- Upload blessed-tea-logo.png to the repository root along with updated index.html and admin.html.
- Both customer and admin pages display the Blessed Tea logo and use it as the browser favicon.
