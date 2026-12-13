# Trendora Customer Application — v1

A responsive customer-facing product discovery website built with Python, Flask, SQLite-ready architecture (this demo currently reads from `products.json`), HTML, CSS and JavaScript.

## Features
- Responsive desktop and mobile storefront
- Product search
- Category filters
- Sorting by sample price and sample rating
- Product detail modal
- Save/favourite list (stored in the visitor's browser)
- Compare up to 3 sample products
- About and transparency/disclosure section

## Run on Windows
1. Extract this ZIP.
2. Open the `trendora_customer_app` folder in VS Code.
3. Open Terminal in that folder.
4. Create and activate a virtual environment:

   ```powershell
   py -m venv .venv
   .venv\Scripts\activate
   ```

5. Install Flask:

   ```powershell
   pip install -r requirements.txt
   ```

6. Run:

   ```powershell
   python app.py
   ```

7. Open `http://127.0.0.1:5001`.

## Important demo limitations
- The products, prices, previous prices and ratings in `products.json` are illustrative sample data only. They are not current offers, verified ratings or endorsements.
- Images are loaded from Unsplash URLs and require an internet connection. Replace them with images you own or are licensed to use before publishing.
- There are no checkout, payment, customer accounts, affiliate links, live product feeds or social publishing features.
- No customer personal information is collected.
- This customer app is currently separate from the Trendora creator dashboard. The next integration step is to connect a curated, approved public catalogue from the admin dashboard through a shared backend. Do not expose private research notes or unverified products.
- Before public deployment, add production hosting configuration, HTTPS, security review, error handling and any required privacy/legal pages.
- Affiliate links should only be added when an eligible account holder has an approved programme account and the links/disclosures comply with the programme's current rules.

## Files
- `app.py` — Flask server and product API
- `products.json` — sample product catalogue
- `templates/index.html` — customer-facing page
- `static/style.css` — responsive design
- `static/app.js` — search, filters, favourites and comparison
