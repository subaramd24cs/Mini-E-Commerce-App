"use strict";

const products = [
  {
    id: "mug-01",
    name: "Sunday Ceramic Mug",
    price: 349,
    category: "Home",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=720&q=85",
    description: "Your slow mornings just got a little sweeter."
  },
  {
    id: "tote-02",
    name: "Everyday Canvas Tote",
    price: 499,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=720&q=85",
    description: "Room for all the things the day brings."
  },
  {
    id: "bottle-03",
    name: "Flow Insulated Bottle",
    price: 699,
    category: "Lifestyle",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=720&q=85",
    description: "A little hydration, wherever you wander."
  },
  {
    id: "candle-04",
    name: "Golden Hour Candle",
    price: 429,
    category: "Home",
    image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=720&q=85",
    description: "Warm amber and soft vanilla, poured by hand."
  },
  {
    id: "notebook-05",
    name: "The Daydream Notebook",
    price: 279,
    category: "Stationery",
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=720&q=85",
    description: "For big ideas, little lists, and everything between."
  },
  {
    id: "lamp-06",
    name: "Pebble Bedside Lamp",
    price: 899,
    category: "Home",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=720&q=85",
    description: "A soft glow for your favorite quiet corner."
  },
  {
    id: "pouch-07",
    name: "Little Things Pouch",
    price: 329,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=720&q=85",
    description: "Keep your everyday essentials close at hand."
  },
  {
    id: "speaker-08",
    name: "Pocket Tune Speaker",
    price: 1199,
    category: "Lifestyle",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=720&q=85",
    description: "Your soundtrack, with you from room to room."
  },
  {
    id: "planter-09",
    name: "Little Leaf Planter",
    price: 389,
    category: "Home",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=720&q=85",
    description: "A happy home for your leafy little friends."
  }
];

const CART_STORAGE_KEY = "nova-market-cart";
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_CHARGE = 40;
const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const productGrid = document.querySelector("#product-grid");
const categoryFilters = document.querySelector("#category-filters");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const resultCount = document.querySelector("#result-count");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#header-cart-count");
const cartHeadingCount = document.querySelector("#cart-heading-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartDelivery = document.querySelector("#cart-delivery");
const cartTotal = document.querySelector("#cart-total");
const deliveryHint = document.querySelector("#delivery-hint");
const clearCartButton = document.querySelector("#clear-cart-button");
const checkoutButton = document.querySelector("#checkout-button");
const checkoutDialog = document.querySelector("#checkout-dialog");
const toast = document.querySelector("#toast");

let selectedCategory = "All";
let cart = loadCart();
let toastTimeout;

function formatPrice(amount) {
  return currencyFormatter.format(amount);
}

// Keep only valid product IDs and positive integer quantities from saved data.
function loadCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart === null) return [];

    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) throw new TypeError("Saved cart must be a list.");

    const validProducts = new Set(products.map((product) => product.id));
    const quantitiesById = new Map();
    parsedCart.forEach((item) => {
      if (
        item &&
        typeof item.id === "string" &&
        validProducts.has(item.id) &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0
      ) {
        quantitiesById.set(item.id, (quantitiesById.get(item.id) || 0) + item.quantity);
      }
    });

    return Array.from(quantitiesById, ([id, quantity]) => ({ id, quantity }));
  } catch (error) {
    console.warn("Saved cart data could not be read; starting with an empty cart.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return true;
  } catch (error) {
    console.error("Cart changes could not be saved to local storage.", error);
    showToast("Your cart changed, but this browser could not save it. Please check storage settings.", true);
    return false;
  }
}

function getCartProducts() {
  return cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);
}

function getCartTotals() {
  const subtotal = getCartProducts().reduce((total, item) => total + item.price * item.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  return { subtotal, delivery, total: subtotal + delivery };
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  categoryFilters.innerHTML = categories.map((category) => `
    <button class="filter-chip" type="button" data-category="${category}" aria-pressed="${category === selectedCategory}">
      ${category}
    </button>
  `).join("");
}

function renderProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  let visibleProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    const searchableText = `${product.name} ${product.category} ${product.description}`.toLowerCase();
    return matchesCategory && searchableText.includes(searchTerm);
  });

  if (sortSelect.value === "price-low") visibleProducts = [...visibleProducts].sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-high") visibleProducts = [...visibleProducts].sort((a, b) => b.price - a.price);
  if (sortSelect.value === "name") visibleProducts = [...visibleProducts].sort((a, b) => a.name.localeCompare(b.name));

  resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "find" : "finds"}`;
  if (visibleProducts.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-results">
        <strong>No little treasures found</strong>
        Try another search or choose a different category.
      </div>
    `;
    return;
  }

  const cartIds = new Set(cart.map((item) => item.id));
  productGrid.innerHTML = visibleProducts.map((product, index) => `
    <article class="product-card" style="animation-delay:${Math.min(index * 35, 175)}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.category}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-buy-row">
          <span class="product-price">${formatPrice(product.price)}${product.price >= 500 ? `<small>${formatPrice(Math.round(product.price * 1.12))}</small>` : ""}</span>
          <button class="add-button" type="button" data-add-id="${product.id}" aria-label="Add ${product.name} to cart">
            ${cartIds.has(product.id) ? "＋ Add more" : "＋ Add to cart"}
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const items = getCartProducts();
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const { subtotal, delivery, total } = getCartTotals();

  cartCount.textContent = itemCount;
  cartHeadingCount.textContent = `(${itemCount})`;
  cartSubtotal.textContent = formatPrice(subtotal);
  cartDelivery.textContent = delivery === 0 && subtotal > 0 ? "FREE" : formatPrice(delivery);
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = itemCount === 0;
  clearCartButton.hidden = itemCount === 0;
  deliveryHint.textContent = subtotal === 0
    ? `Add something lovely to your cart.`
    : subtotal >= FREE_DELIVERY_THRESHOLD
      ? "You’ve unlocked free delivery. Lovely!"
      : `Add ${formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.`;

  if (items.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <span class="empty-cart-icon" aria-hidden="true">♡</span>
        <strong>Your cart is taking a little break.</strong>
        <p>When something catches your eye, it’ll be right here.</p>
      </div>
    `;
  } else {
    cartItems.innerHTML = items.map((item) => `
      <article class="cart-item">
        <img class="cart-item-image" src="${item.image}" alt="" loading="lazy">
        <div>
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)} each</div>
          <div class="quantity-control" aria-label="${item.name} quantity">
            <button type="button" data-quantity-id="${item.id}" data-change="-1" aria-label="Decrease ${item.name} quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity-id="${item.id}" data-change="1" aria-label="Increase ${item.name} quantity">+</button>
          </div>
        </div>
        <div class="cart-item-end">
          <div class="cart-item-line-total">${formatPrice(item.price * item.quantity)}</div>
          <button class="remove-item" type="button" data-remove-id="${item.id}" aria-label="Remove ${item.name} from cart">Remove</button>
        </div>
      </article>
    `).join("");
  }
}

function renderApp() {
  renderProducts();
  renderCart();
}

function showToast(message, isWarning) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.toggle("toast-warning", Boolean(isWarning));
  toast.classList.add("is-visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

function addToCart(productId) {
  const product = products.find((entry) => entry.id === productId);
  if (!product) {
    showToast("That product is no longer available.", true);
    return;
  }

  const cartItem = cart.find((item) => item.id === productId);
  if (cartItem) cartItem.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  const saved = saveCart();
  renderApp();
  if (saved) showToast(`${product.name} added to your cart.`);
}

function changeQuantity(productId, amount) {
  const cartItem = cart.find((item) => item.id === productId);
  if (!cartItem) return;

  cartItem.quantity += amount;
  if (cartItem.quantity <= 0) cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderApp();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  const saved = saveCart();
  renderApp();
  if (saved) showToast("Item removed from your cart.");
}

function clearCart() {
  cart = [];
  const saved = saveCart();
  renderApp();
  if (saved) showToast("Your cart is all cleared.");
}

function openCheckoutPreview() {
  const items = getCartProducts();
  if (items.length === 0) return;

  const { subtotal, delivery, total } = getCartTotals();
  document.querySelector("#dialog-order-items").innerHTML = items.map((item) => `
    <div class="dialog-order-item">
      <span>${item.name} <strong>× ${item.quantity}</strong></span>
      <span>${formatPrice(item.price * item.quantity)}</span>
    </div>
  `).join("");
  document.querySelector("#dialog-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#dialog-delivery").textContent = delivery === 0 ? "FREE" : formatPrice(delivery);
  document.querySelector("#dialog-total").textContent = formatPrice(total);
  checkoutDialog.showModal();
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  selectedCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-id]");
  if (button) addToCart(button.dataset.addId);
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity-id]");
  const removeButton = event.target.closest("[data-remove-id]");

  if (quantityButton) changeQuantity(quantityButton.dataset.quantityId, Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(removeButton.dataset.removeId);
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
clearCartButton.addEventListener("click", clearCart);
checkoutButton.addEventListener("click", openCheckoutPreview);

document.querySelector("#search-form").addEventListener("submit", (event) => event.preventDefault());
document.querySelector(".header-cart").addEventListener("click", (event) => {
  if (cart.length > 0 && window.matchMedia("(max-width: 720px)").matches) {
    event.preventDefault();
    document.querySelector("#shopping-cart").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

renderCategories();
renderApp();
