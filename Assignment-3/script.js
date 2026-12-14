/**
 * Assignment 3 — Interactive Apple Store Clone
 * Covers ES6+, DOM manipulation, Array methods (map/filter/reduce),
 * Regular Expression form validation, and Fetch API with async/await.
 */

const CART_STORAGE_KEY = "appleStoreCart_v1";

/**
 * In-memory cart array hydrated from localStorage so state persists
 * across index.html, product.html, and cart.html.
 */
let cart = loadCart();
let catalogProducts = [];
let activeCategory = "All";

/* --------------------------------------------------------------------------
   Utility Helpers
   -------------------------------------------------------------------------- */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCurrency(amount, showCents = false) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: showCents ? 2 : 0,
    maximumFractionDigits: showCents ? 2 : 0,
  }).format(amount);
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  container.innerHTML = "";
  const toast = document.createElement("div");
  toast.className =
    "cart-toast bg-dark text-white rounded-4 shadow-lg p-3 d-flex align-items-center justify-content-between gap-3";
  toast.innerHTML = `
    <div class="d-flex align-items-center gap-2 small">
      <i class="bi bi-check-circle-fill text-success fs-5"></i>
      <span>${escapeHtml(message)}</span>
    </div>
    <a href="cart.html" class="btn btn-sm btn-light rounded-pill px-3 fw-medium text-nowrap">
      View Bag
    </a>
  `;
  container.appendChild(toast);

  window.setTimeout(() => {
    if (toast.parentNode === container) {
      toast.remove();
    }
  }, 3000);
}

/* --------------------------------------------------------------------------
   Cart State Operations (using map / filter / reduce)
   -------------------------------------------------------------------------- */

function getCartItemCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateHeaderCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;
  badge.textContent = String(getCartItemCount());
}

function addToCart(product, options = {}) {
  const finish = options.finish || (product.finishes && product.finishes[0]) || "Standard";
  const configLabel =
    options.configLabel ||
    (product.configs && product.configs[0] ? product.configs[0].label : "Base");
  const unitPrice = Number(options.price ?? product.price);
  const quantity = Math.max(1, Math.min(99, Number(options.quantity) || 1));
  const key = `${product.id}__${finish}__${configLabel}`;

  const existing = cart.find((item) => item.key === key);
  if (existing) {
    cart = cart.map((item) =>
      item.key === key
        ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
        : item,
    );
  } else {
    cart = [
      ...cart,
      {
        key,
        id: product.id,
        name: product.name,
        image: product.image,
        finish,
        configLabel,
        price: unitPrice,
        quantity,
      },
    ];
  }

  saveCart();
  updateHeaderCartBadge();
  showToast(`Added ${product.name} to your bag.`);
}

function updateCartItemQuantity(itemKey, newQuantity) {
  const parsedQty = Number(newQuantity);
  if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
    removeCartItem(itemKey);
    return;
  }

  const clampedQty = Math.min(99, Math.floor(parsedQty));
  cart = cart.map((item) =>
    item.key === itemKey ? { ...item, quantity: clampedQty } : item,
  );
  saveCart();
  updateHeaderCartBadge();
  renderCartPage();
}

function removeCartItem(itemKey) {
  cart = cart.filter((item) => item.key !== itemKey);
  saveCart();
  updateHeaderCartBadge();
  renderCartPage();
}

function clearCart() {
  cart = [];
  saveCart();
  updateHeaderCartBadge();
  renderCartPage();
}

/* --------------------------------------------------------------------------
   Fetch API — Load products.json dynamically
   -------------------------------------------------------------------------- */

async function fetchProducts() {
  const response = await fetch("products.json");
  if (!response.ok) {
    throw new Error(`Failed to load products.json (HTTP ${response.status})`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Invalid product catalog format.");
  }
  return data;
}

/* --------------------------------------------------------------------------
   Homepage (index.html) — Dynamic Product Grid & Category Filtering
   -------------------------------------------------------------------------- */

function renderProductGrid(products, category = "All") {
  const grid = document.getElementById("productGrid");
  const countLabel = document.getElementById("productCount");
  if (!grid) return;

  const visibleProducts =
    category === "All"
      ? products
      : products.filter((product) => product.category === category);

  if (countLabel) {
    const noun = visibleProducts.length === 1 ? "model" : "models";
    countLabel.textContent = `${visibleProducts.length} ${noun} available`;
  }

  if (visibleProducts.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="border rounded-4 p-5 text-center bg-body-tertiary">
          <p class="text-secondary mb-0">No products found in this category.</p>
        </div>
      </div>
    `;
    return;
  }

  grid.innerHTML = visibleProducts
    .map(
      (product) => `
      <div class="col">
        <article class="card h-100 border rounded-4 overflow-hidden product-card">
          <div
            class="bg-body-tertiary p-3 d-flex align-items-center justify-content-center"
            style="height: 230px"
          >
            <a href="product.html?id=${encodeURIComponent(product.id)}" class="h-100 d-flex align-items-center justify-content-center">
              <img
                src="${escapeHtml(product.image)}"
                class="img-fluid object-fit-cover rounded-3 mh-100"
                alt="${escapeHtml(product.alt || product.name)}"
              />
            </a>
          </div>
          <div class="card-body d-flex flex-column p-4">
            <span
              class="text-uppercase fw-bold text-danger small mb-1"
              style="font-size: 0.72rem"
            >${escapeHtml(product.badge)}</span>
            <h3 class="h5 fw-bold mb-1">
              <a
                href="product.html?id=${encodeURIComponent(product.id)}"
                class="text-decoration-none text-dark"
              >${escapeHtml(product.name)}</a>
            </h3>
            <p class="text-secondary small mb-3 flex-grow-1">
              ${escapeHtml(product.tagline)}
            </p>
            <div class="fw-bold mb-3">From ${formatCurrency(product.price)}</div>
            <button
              type="button"
              class="btn btn-apple w-100 py-2 fw-medium border-0 add-to-cart-btn"
              data-product-id="${escapeHtml(product.id)}"
            >
              Add to Bag
            </button>
          </div>
        </article>
      </div>
    `,
    )
    .join("");
}

function updateCategoryFilterUI(category) {
  const buttons = document.querySelectorAll("#categoryFilterBar [data-category-filter]");
  buttons.forEach((btn) => {
    const isActive = btn.dataset.categoryFilter === category;
    btn.classList.toggle("btn-dark", isActive);
    btn.classList.toggle("btn-outline-secondary", !isActive);
  });
}

async function initStorefrontPage() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const statusBox = document.getElementById("catalogStatus");
  grid.innerHTML = `
    <div class="col-12 text-center py-5 text-secondary">
      <div class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
      Loading products from catalog...
    </div>
  `;

  try {
    catalogProducts = await fetchProducts();
    const urlParams = new URLSearchParams(window.location.search);
    const requestedCategory = urlParams.get("category");
    const validCategories = ["All", "Mac", "iPhone", "iPad", "Watch", "AirPods"];
    if (requestedCategory && validCategories.includes(requestedCategory)) {
      activeCategory = requestedCategory;
      updateCategoryFilterUI(activeCategory);
    }
    renderProductGrid(catalogProducts, activeCategory);
  } catch (error) {
    grid.innerHTML = "";
    if (statusBox) {
      statusBox.className = "alert alert-danger rounded-4";
      statusBox.textContent =
        "Unable to load products.json. Make sure you are running via a local HTTP server (e.g., Live Server or python -m http.server).";
    }
    const countLabel = document.getElementById("productCount");
    if (countLabel) countLabel.textContent = "Catalog unavailable";
    console.error(error);
    return;
  }

  // Event delegation for dynamic "Add to Bag" buttons
  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart-btn");
    if (!button) return;

    const productId = button.dataset.productId;
    const product = catalogProducts.find((item) => item.id === productId);
    if (product) {
      addToCart(product);
    }
  });

  // Category filter buttons & navbar category links
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-category-filter]");
    if (!trigger) return;

    const selected = trigger.dataset.categoryFilter;
    if (!selected) return;

    if (trigger.tagName === "A") {
      const navToggle = document.getElementById("nav-toggle");
      if (navToggle) navToggle.checked = false;
    }

    activeCategory = selected;
    updateCategoryFilterUI(activeCategory);
    renderProductGrid(catalogProducts, activeCategory);
  });
}

/* --------------------------------------------------------------------------
   Product Detail Page (product.html)
   -------------------------------------------------------------------------- */

async function initProductDetailPage() {
  const detailRoot = document.getElementById("productDetailRoot");
  if (!detailRoot) return;

  const statusBox = document.getElementById("productStatus");
  const contentBox = document.getElementById("productDetailContent");

  try {
    catalogProducts = await fetchProducts();
  } catch (error) {
    if (contentBox) contentBox.classList.add("d-none");
    if (statusBox) {
      statusBox.className = "alert alert-danger rounded-4";
      statusBox.textContent =
        "Unable to load product details from products.json. Please serve this site over a local HTTP server.";
    }
    console.error(error);
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  const product =
    catalogProducts.find((item) => item.id === requestedId) || catalogProducts[0];

  if (!product) return;

  let selectedFinish = product.finishes[0] || "Standard";
  let selectedConfig = product.configs[0] || { label: "Standard", priceDelta: 0 };

  const breadcrumbCategory = document.getElementById("breadcrumbCategory");
  const breadcrumbTitle = document.getElementById("breadcrumbTitle");
  const detailImage = document.getElementById("detailImage");
  const detailBadge = document.getElementById("detailBadge");
  const detailTitle = document.getElementById("detailTitle");
  const detailTagline = document.getElementById("detailTagline");
  const detailPrice = document.getElementById("detailPrice");
  const detailDescription = document.getElementById("detailDescription");
  const finishOptions = document.getElementById("finishOptions");
  const configOptions = document.getElementById("configOptions");
  const detailSpecs = document.getElementById("detailSpecs");
  const addForm = document.getElementById("productAddForm");
  const qtyInput = document.getElementById("productQuantity");

  document.title = `Buy ${product.name} - Apple Store (Clone)`;
  if (breadcrumbCategory) {
    breadcrumbCategory.textContent = product.category;
    breadcrumbCategory.href = `index.html?category=${encodeURIComponent(product.category)}#products`;
  }
  if (breadcrumbTitle) breadcrumbTitle.textContent = product.name;
  if (detailImage) {
    detailImage.src = product.detailImage || product.image;
    detailImage.alt = product.alt || product.name;
  }
  if (detailBadge) detailBadge.textContent = product.badge;
  if (detailTitle) detailTitle.textContent = product.name;
  if (detailTagline) detailTagline.textContent = product.tagline;
  if (detailDescription) detailDescription.textContent = product.description;

  const updatePriceDisplay = () => {
    const unitPrice = product.price + (selectedConfig.priceDelta || 0);
    if (detailPrice) {
      detailPrice.textContent = formatCurrency(unitPrice, true);
    }
    if (detailTagline) {
      detailTagline.textContent = `${selectedFinish} finish · ${selectedConfig.label}`;
    }
  };

  const renderFinishes = () => {
    if (!finishOptions) return;
    finishOptions.innerHTML = product.finishes
      .map(
        (finish) => `
        <button
          type="button"
          class="btn border rounded-3 p-3 flex-fill text-center option-card ${finish === selectedFinish ? "active" : ""}"
          data-finish="${escapeHtml(finish)}"
        >
          <strong>${escapeHtml(finish)}</strong>
        </button>
      `,
      )
      .join("");
  };

  const renderConfigs = () => {
    if (!configOptions) return;
    configOptions.innerHTML = product.configs
      .map(
        (cfg, index) => `
        <button
          type="button"
          class="btn border rounded-3 p-3 d-flex justify-content-between align-items-center text-start option-card ${cfg.label === selectedConfig.label ? "active" : ""}"
          data-config-index="${index}"
        >
          <span>${escapeHtml(cfg.label)}</span>
          <span class="fw-semibold">${cfg.priceDelta > 0 ? `+${formatCurrency(cfg.priceDelta, true)}` : "Included"}</span>
        </button>
      `,
      )
      .join("");
  };

  const renderSpecs = () => {
    if (!detailSpecs || !product.specs) return;
    const entries = Object.entries(product.specs);
    const midpoint = Math.ceil(entries.length / 2);
    const columns = [entries.slice(0, midpoint), entries.slice(midpoint)];

    detailSpecs.innerHTML = columns
      .map(
        (colEntries) => `
        <div class="col">
          <dl>
            ${colEntries
              .map(
                ([key, val]) => `
              <dt class="fw-bold">${escapeHtml(key)}</dt>
              <dd class="text-secondary mb-3">${escapeHtml(val)}</dd>
            `,
              )
              .join("")}
          </dl>
        </div>
      `,
      )
      .join("");
  };

  renderFinishes();
  renderConfigs();
  renderSpecs();
  updatePriceDisplay();

  if (finishOptions) {
    finishOptions.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-finish]");
      if (!btn) return;
      selectedFinish = btn.dataset.finish;
      renderFinishes();
      updatePriceDisplay();
    });
  }

  if (configOptions) {
    configOptions.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-config-index]");
      if (!btn) return;
      const idx = Number(btn.dataset.configIndex);
      if (product.configs[idx]) {
        selectedConfig = product.configs[idx];
        renderConfigs();
        updatePriceDisplay();
      }
    });
  }

  if (addForm) {
    addForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const quantity = qtyInput ? Math.max(1, Math.min(10, Number(qtyInput.value) || 1)) : 1;
      if (qtyInput) qtyInput.value = String(quantity);

      addToCart(product, {
        finish: selectedFinish,
        configLabel: selectedConfig.label,
        price: product.price + (selectedConfig.priceDelta || 0),
        quantity,
      });
    });
  }
}

/* --------------------------------------------------------------------------
   Cart Page (cart.html) — Dynamic Rendering & Totals (map/filter/reduce)
   -------------------------------------------------------------------------- */

function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;

  const emptyState = document.getElementById("emptyCartState");
  const clearBtn = document.getElementById("clearCartBtn");
  const itemCountEl = document.getElementById("summaryItemCount");
  const subtotalEl = document.getElementById("summarySubtotal");
  const totalEl = document.getElementById("summaryTotal");
  const emptyCheckoutAlert = document.getElementById("checkoutEmptyCartAlert");

  const totalItems = getCartItemCount();
  const subtotal = getCartSubtotal();

  if (itemCountEl) itemCountEl.textContent = String(totalItems);
  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal, true);
  if (totalEl) totalEl.textContent = formatCurrency(subtotal, true);

  if (cart.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.classList.remove("d-none");
    if (clearBtn) clearBtn.classList.add("d-none");
    return;
  }

  if (emptyState) emptyState.classList.add("d-none");
  if (clearBtn) clearBtn.classList.remove("d-none");
  if (emptyCheckoutAlert) emptyCheckoutAlert.classList.add("d-none");

  container.innerHTML = cart
    .map((item) => {
      const lineTotal = item.price * item.quantity;
      const encodedKey = escapeHtml(item.key);
      return `
        <article class="card border rounded-4 p-3 p-md-4" data-item-key="${encodedKey}">
          <div class="row g-3 align-items-center">
            <div class="col-4 col-sm-3 col-md-2">
              <div class="bg-body-tertiary rounded-3 p-2 d-flex align-items-center justify-content-center" style="height: 84px">
                <img
                  src="${escapeHtml(item.image)}"
                  alt="${escapeHtml(item.name)}"
                  class="img-fluid rounded-2 mh-100 object-fit-cover"
                />
              </div>
            </div>
            <div class="col-8 col-sm-9 col-md-5">
              <h3 class="h6 fw-bold mb-1">
                <a href="product.html?id=${encodeURIComponent(item.id)}" class="text-decoration-none text-dark">
                  ${escapeHtml(item.name)}
                </a>
              </h3>
              <p class="text-secondary small mb-1">
                ${escapeHtml(item.finish)} · ${escapeHtml(item.configLabel)}
              </p>
              <div class="text-secondary small">
                Unit price: ${formatCurrency(item.price, true)}
              </div>
            </div>
            <div class="col-7 col-md-3">
              <label class="visually-hidden" for="qty-${encodedKey}">Quantity</label>
              <div class="d-flex align-items-center gap-2">
                <button
                  type="button"
                  class="btn btn-outline-secondary rounded-circle qty-btn cart-qty-dec"
                  data-key="${encodedKey}"
                  aria-label="Decrease quantity"
                >
                  <i class="bi bi-dash"></i>
                </button>
                <input
                  type="number"
                  id="qty-${encodedKey}"
                  class="form-control form-control-sm text-center fw-semibold cart-qty-input"
                  data-key="${encodedKey}"
                  value="${item.quantity}"
                  min="1"
                  max="99"
                  style="width: 58px"
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary rounded-circle qty-btn cart-qty-inc"
                  data-key="${encodedKey}"
                  aria-label="Increase quantity"
                >
                  <i class="bi bi-plus"></i>
                </button>
              </div>
            </div>
            <div class="col-5 col-md-2 text-end">
              <div class="fw-bold mb-1">${formatCurrency(lineTotal, true)}</div>
              <button
                type="button"
                class="btn btn-link btn-sm text-danger text-decoration-none p-0 cart-remove-btn"
                data-key="${encodedKey}"
              >
                Remove
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* --------------------------------------------------------------------------
   Checkout Form Validation (Lecture 14 — Regular Expressions)
   -------------------------------------------------------------------------- */

const VALIDATION_RULES = {
  name: {
    inputId: "checkoutName",
    errorId: "errorName",
    validate(value) {
      const trimmed = value.trim();
      const nameRegex = /^[a-zA-Z][a-zA-Z\s'.-]{1,59}$/;
      return nameRegex.test(trimmed);
    },
    message: "Enter a valid full name (2–60 letters; no numbers or symbols).",
  },
  email: {
    inputId: "checkoutEmail",
    errorId: "errorEmail",
    validate(value) {
      const trimmed = value.trim();
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return emailRegex.test(trimmed);
    },
    message: "Enter a valid email address (e.g., name@example.com).",
  },
  phone: {
    inputId: "checkoutPhone",
    errorId: "errorPhone",
    validate(value) {
      const trimmed = value.trim();
      const formatRegex = /^\+?[\d\s\-()]{10,18}$/;
      const digitsOnly = trimmed.match(/\d/g) || [];
      return formatRegex.test(trimmed) && digitsOnly.length >= 10 && digitsOnly.length <= 15;
    },
    message:
      "Enter a valid phone number with 10–15 digits (e.g., +92 300 1234567).",
  },
  address: {
    inputId: "checkoutAddress",
    errorId: "errorAddress",
    validate(value) {
      const trimmed = value.trim();
      const addressRegex = /^[a-zA-Z0-9\s,.\-#/]{10,150}$/;
      return addressRegex.test(trimmed);
    },
    message:
      "Enter a complete shipping address (10–150 characters; street, city, postal code).",
  },
};

function validateCheckoutField(fieldKey) {
  const rule = VALIDATION_RULES[fieldKey];
  if (!rule) return false;

  const input = document.getElementById(rule.inputId);
  const errorBox = document.getElementById(rule.errorId);
  if (!input || !errorBox) return false;

  const isValid = rule.validate(input.value);
  input.classList.toggle("is-invalid", !isValid);
  input.classList.toggle("is-valid", isValid);
  errorBox.textContent = isValid ? "" : rule.message;
  return isValid;
}

function initCartAndCheckoutPage() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;

  renderCartPage();

  // Quantity +, -, and Remove via event delegation
  container.addEventListener("click", (event) => {
    const decBtn = event.target.closest(".cart-qty-dec");
    if (decBtn) {
      const item = cart.find((entry) => entry.key === decBtn.dataset.key);
      if (item) updateCartItemQuantity(item.key, item.quantity - 1);
      return;
    }

    const incBtn = event.target.closest(".cart-qty-inc");
    if (incBtn) {
      const item = cart.find((entry) => entry.key === incBtn.dataset.key);
      if (item) updateCartItemQuantity(item.key, item.quantity + 1);
      return;
    }

    const removeBtn = event.target.closest(".cart-remove-btn");
    if (removeBtn) {
      removeCartItem(removeBtn.dataset.key);
    }
  });

  // Direct quantity number input changes
  container.addEventListener("change", (event) => {
    const qtyInput = event.target.closest(".cart-qty-input");
    if (!qtyInput) return;
    updateCartItemQuantity(qtyInput.dataset.key, qtyInput.value);
  });

  const clearBtn = document.getElementById("clearCartBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearCart);
  }

  // Checkout validation & submission
  const checkoutForm = document.getElementById("checkoutForm");
  if (!checkoutForm) return;

  Object.keys(VALIDATION_RULES).forEach((key) => {
    const rule = VALIDATION_RULES[key];
    const input = document.getElementById(rule.inputId);
    if (!input) return;

    input.addEventListener("blur", () => validateCheckoutField(key));
    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid") || input.classList.contains("is-valid")) {
        validateCheckoutField(key);
      }
    });
  });

  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const emptyCheckoutAlert = document.getElementById("checkoutEmptyCartAlert");
    const confirmationBox = document.getElementById("orderConfirmation");

    if (cart.length === 0) {
      if (emptyCheckoutAlert) emptyCheckoutAlert.classList.remove("d-none");
      return;
    }
    if (emptyCheckoutAlert) emptyCheckoutAlert.classList.add("d-none");

    const results = Object.keys(VALIDATION_RULES).map((key) =>
      validateCheckoutField(key),
    );
    const allValid = results.every(Boolean);

    if (!allValid) {
      const firstInvalid = checkoutForm.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const customerName = document.getElementById("checkoutName").value.trim();
    const customerEmail = document.getElementById("checkoutEmail").value.trim();
    const orderTotal = getCartSubtotal();
    const orderItemCount = getCartItemCount();
    const orderNumber = `APL-${Math.floor(100000 + Math.random() * 900000)}`;

    clearCart();
    checkoutForm.reset();
    Object.values(VALIDATION_RULES).forEach((rule) => {
      const input = document.getElementById(rule.inputId);
      if (input) input.classList.remove("is-valid", "is-invalid");
    });

    if (confirmationBox) {
      confirmationBox.classList.remove("d-none");
      confirmationBox.innerHTML = `
        <div class="d-flex align-items-start gap-3">
          <i class="bi bi-check-circle-fill fs-3 text-success"></i>
          <div>
            <h2 class="h5 fw-bold mb-1">Order Confirmed (${escapeHtml(orderNumber)})</h2>
            <p class="mb-1">
              Thank you, <strong>${escapeHtml(customerName)}</strong>! Your order of
              ${orderItemCount} item(s) totaling <strong>${formatCurrency(orderTotal, true)}</strong>
              has been placed.
            </p>
            <p class="small mb-0 text-secondary">
              A confirmation receipt will be sent to ${escapeHtml(customerEmail)}.
            </p>
          </div>
        </div>
      `;
      confirmationBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

/* --------------------------------------------------------------------------
   App Initialization
   -------------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  updateHeaderCartBadge();
  initStorefrontPage();
  initProductDetailPage();
  initCartAndCheckoutPage();
});
