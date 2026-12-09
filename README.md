# Nova Market — Mini E-Commerce Shopping Cart

A polished, responsive storefront built as an InternCircle Full Stack Web Development Project 05. Browse a fictional collection, filter and search products, and manage a shopping cart that persists in your browser.

## Features

- Nine fictional products rendered dynamically from a JavaScript product array.
- Responsive product catalog with product photos, categories, descriptions, INR prices, and add-to-cart controls.
- Live product search, category filters, and sorting by price or name.
- Shopping cart with live item count, quantity controls, remove-item and clear-cart actions.
- Automatic subtotal, delivery charge, and grand total calculations. Delivery is ₹40 below ₹500 and free from ₹500.
- Cart persistence with `localStorage`, including safe handling of malformed or outdated saved cart data.
- Accessible checkout preview using the native HTML `<dialog>` element.
- Checkout is explicitly a demo: no payment details are requested, stored, or processed.
- Keyboard shortcut (`Ctrl+K` / `⌘K`) to focus product search.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage API

## Run with VS Code Live Server

1. Open the `Mini-E-Commerce-App` folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and select **Open with Live Server** (or click **Go Live** in the status bar).
4. The storefront will open in your browser. Add products to verify that the cart remains after a page refresh.

No package installation or build step is required. Product photos and the optional web fonts load from external URLs, so an internet connection is needed for those assets; the cart and shopping interactions run locally in your browser.

## Project files

- `index.html` — storefront structure, navigation, cart, and checkout dialog.
- `style.css` — responsive visual design, component states, and motion preferences.
- `script.js` — product data, rendering, filtering, cart calculations, and persistence.
- `README.md` — project overview and setup guide.
