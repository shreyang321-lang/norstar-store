# NORSTAR

A responsive e-commerce storefront built with React, TypeScript, Vite, and Supabase. Customers can browse products, manage a cart and delivery addresses, place Cash on Delivery orders, and track order status. An RLS-protected admin area supports product, category, image, and order management.

## Run locally

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the migrations in order from `supabase/migrations`. The second migration adds sample products and categories; prices and stock are starter values to review before launch.
3. Copy `.env.example` to `.env.local` and add your project's **Project URL** and **anon/public key** from Supabase Settings → API.
4. Install dependencies and start the app:

   ```sh
   npm install
   npm run dev
   ```

Never put a Supabase service-role key in the browser app. The anon key is designed for client use; the database RLS policies enforce access.

Without `.env.local`, the storefront runs in demo mode. Demo guest orders are kept in this browser's local storage and appear in the admin console in the same browser only; they are not shared with other devices or browsers. Configure Supabase for shared, persistent orders.

## Create an administrator

1. Register a customer account in the app and confirm the email if email confirmation is enabled.
2. In Supabase SQL Editor, promote that account using its Auth user UUID:

   ```sql
   insert into public.admins (user_id)
   values ('AUTH_USER_UUID');
   ```

The admin console is available at `/admin`. Admin privileges are checked by RLS; hiding the route is not used as authorization.

## Add products

Use the admin console to add categories and products. Set a unique product barcode in the product editor for items that will be delivery-scanned. Product images are uploaded to the public `product-images` storage bucket; only admins can upload, update, or delete files. Public URLs are stored on products.

## Delivery scanning

Admins schedule each order's delivery date in the admin order list; new orders remain unscheduled until an admin sets a date. Customers can see the scheduled date in order history. The staff-only delivery desk at `/delivery` lists orders whose scheduled date is today or earlier and whose status is **Out for Delivery**. Set that status when the order is ready to go out. Scan each unit's product barcode with a keyboard-wedge scanner (or enter the barcode and press Enter); an order can only be marked delivered after all its item quantities have been scanned. Apply the latest migrations so delivery dates and barcodes are stored and guest order tracking includes schedule changes. Existing products need barcodes entered in the admin catalog before they can be scanned.

## Order and realtime behavior

Orders are created by the `place_order` database function. It verifies the customer's address, locks and validates stock, snapshots product names/prices/address details, reduces inventory, clears the cart, and records COD payment in one transaction. Customers can only read their own orders; only admins can change statuses. Order status changes are subscribed to through Supabase Realtime.

## Production setup

Configure Supabase Auth email/redirect settings for your deployment domain. Apply migrations through the Supabase CLI in production, use HTTPS, and periodically back up the project database and Storage bucket.

### Deploy to GitHub Pages

The GitHub Actions workflow in `.github/workflows/deploy-pages.yml` builds and deploys this site to GitHub Pages when changes are pushed to `main`. In the repository settings, enable **Pages → Build and deployment → GitHub Actions**. To connect Supabase, add repository variables named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with your Supabase Project URL and anon/public key. Never use the service-role key in the browser app. After deployment, add `https://YOUR_GITHUB_USERNAME.github.io` and `https://YOUR_GITHUB_USERNAME.github.io/norstar-store/` to Supabase Auth's allowed redirect URLs.
