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

CUSTOMIZABLE DRINK ORDERS:
- Customers can choose Tea or Water base, 0%, 50%, or 100% sugar, 16 oz or 22 oz, and Pearl, Nata, Tri-color Nata, and Crystal Balls add-ons.
- Default pricing in app.js: 16 oz uses listed menu price; 22 oz adds PHP 10; each add-on adds PHP 10. Change SIZE_UPCHARGE and ADDON_PRICE to your actual prices.
- Order customization details are saved with each order and shown in customer order history and admin orders.

PICKUP / DELIVERY / QR / MAP UPDATE:
- Pickup prices: Milk Tea, Fruit Tea, Fruit Soda: 16 oz PHP 30; 22 oz PHP 40.
- Delivery uses the same drink prices; delivery fee is not calculated automatically and must be confirmed by the shop based on the customer's area and map pin.
- Customers can use their device location or click/drag a pin on the OpenStreetMap map; the order saves coordinates and a Google Maps link.
- GCash and Maya payment options display the supplied QR images. Cash displays no QR. Online payment is not automatically verified; admin must verify the payment reference/receipt.
- The QR images are cropped from the screenshots supplied by the shop owner. Confirm each QR scans correctly before accepting live payments.
- Add-on pricing remains PHP 10 per add-on as a provisional setting in app.js; adjust ADDON_PRICE if needed.
- Menu category label uses Soda Tea for the soda-based drinks.

ADMIN MANAGEMENT UPDATE:
- Admin Orders tab: approve, reject, mark pending, ready for pickup, out for delivery, and complete orders. Completing an order awards one loyalty stamp only once.
- Admin Customers tab: view registered customer names, mobile numbers, IDs, order counts and stamps; ban/unban, restrict/unrestrict, and message customers.
- Admin Products tab: mark menu items available or unavailable. Unavailable products are disabled on the customer menu.
- Customer account shows messages from the shop, including out-of-stock notices.
- Fruit Soda category remains named Fruit Soda. Customers choose Soda based or Water based. Price: 16 oz PHP 35; 22 oz PHP 45. Add-ons remain PHP 10 each.
- Milk Tea and Fruit Tea: 16 oz PHP 30; 22 oz PHP 40.
IMPORTANT: This is still a localStorage prototype. These admin actions only affect the same browser profile/device. A shared online database and secure server-side authentication are required before real customer accounts and orders can be managed across devices. The demo PIN is not secure.

LATEST CUSTOMER PRICING / FEES:
- Fruit Soda is now the exact category name (not Soda Tea), with Soda based or Water based customization.
- Fruit Soda: 16 oz PHP 35; 22 oz PHP 45.
- Milk Tea and Fruit Tea: 16 oz PHP 30; 22 oz PHP 40.
- Small order fee: if drink subtotal is below PHP 100, charge PHP 5 per cup. Subtotal PHP 100 or above has no small-order fee.
- Delivery estimate: PHP 20 base + PHP 5 per driving kilometer from the shop pin. Customer's map pin is routed using OSRM/OpenStreetMap routing; the customer can also open/share the pin in Google Maps.
- Rider pay breakdown: gross delivery pay = PHP 20 + distance_km * PHP 5; estimated 2% withholding = gross * 0.02; rider net = gross * 0.98. The 2% withholding is shown as rider payout information and is not added to customer fees.
- Configure the shop's exact latitude/longitude in Admin > Shop location before distance-based delivery estimates can work. If no shop pin is configured or route lookup fails, the delivery fee remains for shop confirmation.

PROMOTIONS / VOUCHERS / CUSTOMER SERVICE:
- Admin > Promotions / Vouchers: create a global automatic offer or a voucher-code offer. Two supported deals: buy 6 eligible 16 oz drinks and receive one free 16 oz; or buy 5 eligible 22 oz drinks and receive one free 16 oz.
- The free cup is added using the first eligible flavor already selected in the customer's cart. Free cup has no add-ons.
- Customer can enter a voucher code in checkout and click Apply / Claim. Active global offers are auto-claimed when the cart reaches the qualifying quantity.
- Customer Service button is on the login header, login modal and order page. Logged-in customers can send messages and see admin replies. Admin > Customer Service contains conversations and reply controls.
- Admin > Customers / Users allows editing customer name/mobile and setting a new password. Admins cannot view the customer's existing password.
- SECURITY / PROTOTYPE WARNING: This package is still localStorage-based and stores passwords in the browser prototype. Do not deploy for real customer credentials or real payment data until replaced with a secure backend, password hashing, authenticated admin roles, and shared database. Admin password reset is only a prototype demonstration and does not securely deliver a reset link.

LATEST QUANTITY / PROMOTIONS / WALLET UPDATE:
- Custom drink modal has quantity selector (1 to 50). The selected base, sugar, size and add-ons are repeated for the chosen quantity and each cup becomes its own cart item.
- Admin promotions now support Buy 1 Take 1, 5%, 10%, 20%, 30%, 50%, and 100% OFF, in addition to the existing Buy 6 Get 1 (16 oz) and Buy 5 Get 1 (22 oz) offers. Promotions can be global or voucher-code based.
- Customer account > My Wallet displays wallet balance and points. Top-up requests require amount, GCash/Maya/QRPH method, reference ID and screenshot proof. Top-up credit is added only after admin approval. QRPH adds a 2% service fee to the payment amount; the wallet is credited with the requested top-up amount only.
- Existing GCash and Maya QR images are displayed in the top-up flow. An official QRPH merchant QR image still needs to be supplied/configured before accepting QRPH payments.
- Withdrawal requires saved payout details: GCash, Maya or Bank, account holder name, number/account number, and bank name for bank transfers. Requests are pending until admin approval; approval deducts wallet balance, rejection does not.
- Customer can choose Wallet Balance as an order payment method. The wallet is debited at order submission; if admin rejects the order, the demo refunds it. On completion, wallet-paid orders earn 1 point per non-free cup. 1 point is shown as equivalent to PHP 1 purchase value, but points are not cash and cannot be withdrawn. Customers can transfer points to another registered customer by mobile number.
- Admin > Wallet Requests allows viewing top-up proof, references and withdrawal details, then approving or rejecting requests. Admin customer list shows wallet balance and points.
CRITICAL PRODUCTION WARNING:
- This remains a browser localStorage prototype. Customer data, proof images, wallet balances, promo settings and admin reviews only exist in the same browser profile/device and do NOT synchronize between customer phones and admin devices. Browser storage can be modified and must NEVER be treated as real-money custody or authoritative payment records.
- Before taking real top-ups, withdrawals or wallet payments, replace this demo wallet with a secure backend/database, server-side authenticated admin roles, immutable ledger transactions, idempotent approval endpoints, payment verification, audit logs, and secure file storage. Do not use this demo to hold real customer funds.
