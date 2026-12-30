// Replace with your WhatsApp number in international format (digits only, no +, spaces, or dashes)
const WHATSAPP_NUMBER = "923001234567";

const PRODUCTS = [
  {
    id: "pf-m-01",
    name: "Boxy Heavyweight Tee",
    category: "men",
    price: 34.0,
    sizes: ["S", "M", "L", "XL"],
    image: "https://placehold.co/600x750/18181b/f4f4f5?text=PRIME+MEN+TEE"
  },
  {
    id: "pf-m-02",
    name: "Relaxed Pleated Trousers",
    category: "men",
    price: 68.0,
    sizes: ["S", "M", "L", "XL"],
    image: "https://placehold.co/600x750/27272a/f4f4f5?text=PRIME+TROUSERS"
  },
  {
    id: "pf-w-01",
    name: "Cropped Utility Jacket",
    category: "women",
    price: 89.0,
    sizes: ["XS", "S", "M", "L"],
    image: "https://placehold.co/600x750/1f2937/f9fafb?text=PRIME+JACKET"
  },
  {
    id: "pf-w-02",
    name: "Satin Bias Midi Skirt",
    category: "women",
    price: 56.0,
    sizes: ["XS", "S", "M", "L"],
    image: "https://placehold.co/600x750/374151/f9fafb?text=PRIME+SKIRT"
  }
];

const STORAGE_KEY = "prime_fashion_cart_v1";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

const state = {
  filter: "all",
  cart: loadCart()
};

const els = {
  grid: document.getElementById("product-grid"),
  filterButtons: Array.from(document.querySelectorAll(".filter-btn")),
  cartToggle: document.getElementById("cart-toggle"),
  cartClose: document.getElementById("cart-close"),
  cartDrawer: document.getElementById("cart-drawer"),
  cartBackdrop: document.getElementById("cart-backdrop"),
  cartItems: document.getElementById("cart-items"),
  cartCount: document.getElementById("cart-count"),
  cartSubtotal: document.getElementById("cart-subtotal"),
  customerNote: document.getElementById("customer-note"),
  whatsappBtn: document.getElementById("whatsapp-checkout"),
  clearCartBtn: document.getElementById("clear-cart"),
  year: document.getElementById("year")
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderProducts() {
  if (!els.grid) return;

  const visibleProducts =
    state.filter === "all"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === state.filter);

  els.grid.innerHTML = visibleProducts
    .map((product) => {
      const sizeOptions = product.sizes
        .map((size) => `<option value="${escapeHtml(size)}">${escapeHtml(size)}</option>`)
        .join("");

      return `
        <article class="product-card" data-product-id="${escapeHtml(product.id)}">
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.name)}"
            class="product-image"
            loading="lazy"
          />
          <div class="product-body">
            <span class="product-category">${product.category === "men" ? "Men" : "Women"}</span>
            <h3 class="product-title">${escapeHtml(product.name)}</h3>
            <p class="product-price">${usdFormatter.format(product.price)}</p>
            <div class="product-actions">
              <label class="sr-only" for="size-${escapeHtml(product.id)}">Size for ${escapeHtml(product.name)}</label>
              <select id="size-${escapeHtml(product.id)}" class="size-select">
                ${sizeOptions}
              </select>
              <button type="button" class="btn btn-primary add-to-cart-btn">Add to Cart</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function addToCart(productId, size) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return;

  const existing = state.cart.find(
    (item) => item.id === product.id && item.size === size
  );

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      size,
      qty: 1
    });
  }

  saveCart();
  renderCart();
  openCart();
}

function updateQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }

  saveCart();
  renderCart();
}

function removeItem(index) {
  if (index < 0 || index >= state.cart.length) return;
  state.cart.splice(index, 1);
  saveCart();
  renderCart();
}

function renderCart() {
  if (els.cartCount) {
    els.cartCount.textContent = String(getCartCount());
  }
  if (els.cartSubtotal) {
    els.cartSubtotal.textContent = usdFormatter.format(getCartSubtotal());
  }
  if (!els.cartItems) return;

  if (state.cart.length === 0) {
    els.cartItems.innerHTML = `<p class="cart-empty">Your cart is empty. Add a piece to get started.</p>`;
    return;
  }

  els.cartItems.innerHTML = state.cart
    .map(
      (item, index) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <p class="cart-item-title">${escapeHtml(item.name)}</p>
            <p class="cart-item-meta">Size: ${escapeHtml(item.size)} • ${usdFormatter.format(item.price)} each</p>
          </div>
          <div class="cart-item-controls">
            <button type="button" class="qty-btn" data-action="dec" data-index="${index}" aria-label="Decrease quantity">−</button>
            <span class="qty-value">${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-index="${index}" aria-label="Increase quantity">+</button>
            <button type="button" class="remove-btn" data-action="remove" data-index="${index}" aria-label="Remove item">✕</button>
          </div>
        </div>
      `
    )
    .join("");
}

function openCart() {
  if (!els.cartDrawer || !els.cartBackdrop) return;
  els.cartDrawer.hidden = false;
  els.cartBackdrop.hidden = false;
  els.cartToggle?.setAttribute("aria-expanded", "true");
}

function closeCart() {
  if (!els.cartDrawer || !els.cartBackdrop) return;
  els.cartDrawer.hidden = true;
  els.cartBackdrop.hidden = true;
  els.cartToggle?.setAttribute("aria-expanded", "false");
}

function buildWhatsAppOrderUrl() {
  const lines = [
    "Hello PRIME FASHION, I'd like to place this order:",
    ""
  ];

  state.cart.forEach((item, idx) => {
    const lineTotal = usdFormatter.format(item.price * item.qty);
    lines.push(`${idx + 1}. ${item.name} (Size: ${item.size}) x${item.qty} — ${lineTotal}`);
  });

  lines.push("");
  lines.push(`Subtotal (USD): ${usdFormatter.format(getCartSubtotal())}`);

  const note = els.customerNote?.value.trim();
  if (note) {
    lines.push(`Note: ${note}`);
  }

  const cleanNumber = WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function bindEvents() {
  els.filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter || "all";
      els.filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderProducts();
    });
  });

  els.grid?.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart-btn");
    if (!button) return;

    const card = button.closest(".product-card");
    const productId = card?.dataset.productId;
    const sizeSelect = card?.querySelector(".size-select");
    const size = sizeSelect ? sizeSelect.value : "M";
    if (productId) {
      addToCart(productId, size);
    }
  });

  els.cartItems?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (action === "inc") updateQty(index, 1);
    if (action === "dec") updateQty(index, -1);
    if (action === "remove") removeItem(index);
  });

  els.cartToggle?.addEventListener("click", openCart);
  els.cartClose?.addEventListener("click", closeCart);
  els.cartBackdrop?.addEventListener("click", closeCart);

  els.clearCartBtn?.addEventListener("click", () => {
    state.cart = [];
    saveCart();
    renderCart();
  });

  els.whatsappBtn?.addEventListener("click", () => {
    if (state.cart.length === 0) {
      alert("Your cart is empty. Add at least one item before ordering on WhatsApp.");
      return;
    }
    const url = buildWhatsAppOrderUrl();
    window.open(url, "_blank", "noopener,noreferrer");
  });

  if (els.year) {
    els.year.textContent = String(new Date().getFullYear());
  }
}

renderProducts();
renderCart();
bindEvents();