const products = window.COFFEE_PRODUCTS || [];
const storageKey = "brownstone-cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function setCart(cart) {
  localStorage.setItem(storageKey, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = count;
  });
}

function money(value) {
  return `$${value.toFixed(2)}`;
}

function findProduct(id) {
  return products.find((product) => product.id === id);
}

function addToCart(item) {
  const cart = getCart();
  const existing = cart.find((entry) => entry.id === item.id && entry.option === item.option);

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push(item);
  }

  setCart(cart);
}

function initReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  revealElements.forEach((element) => observer.observe(element));
}

function initLoadAnimations() {
  const animated = document.querySelectorAll(".hero__copy, .hero__visual, .spotlight-card, .merch-band__visual img, .light-showcase__muffin, .story-band__collage");

  animated.forEach((element, index) => {
    element.classList.add("animate-on-load");
    element.style.animationDelay = `${index * 120}ms`;
  });
}

function initNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function getSignedInUser() {
  try {
    return JSON.parse(localStorage.getItem("brownstone-user"));
  } catch {
    return null;
  }
}

function getUserInitial(user) {
  const email = String(user?.email || "").trim();
  const name = String(user?.name || "").trim();
  const source = email || name;
  return source ? source.charAt(0).toUpperCase() : "U";
}

function initAuthNav() {
  const nav = document.querySelector("[data-nav]");
  if (!nav) {
    return;
  }

  const user = getSignedInUser();
  if (!user) {
    return;
  }

  const loginLink = nav.querySelector('a[href="login.html"]');
  const signupLink = nav.querySelector('a[href="signup.html"]');

  if (loginLink) {
    loginLink.remove();
  }

  if (signupLink) {
    signupLink.remove();
  }

  const authMenu = document.createElement("div");
  authMenu.className = "auth-menu";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "auth-menu__trigger";
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-haspopup", "true");
  trigger.textContent = getUserInitial(user);

  const dropdown = document.createElement("div");
  dropdown.className = "auth-menu__dropdown";
  dropdown.innerHTML = `
    <p class="auth-menu__email">${user.email || "Signed in user"}</p>
    <button type="button" class="auth-menu__logout">Log out</button>
  `;

  dropdown.querySelector(".auth-menu__logout")?.addEventListener("click", () => {
    localStorage.removeItem("brownstone-user");
    window.location.href = "index.html";
  });

  authMenu.append(trigger, dropdown);
  nav.insertBefore(authMenu, nav.querySelector(".cart-link") || null);
}

function initFloating() {
  document.querySelectorAll("[data-float-root]").forEach((root) => {
    const items = root.querySelectorAll("[data-float]");

    root.addEventListener("mousemove", (event) => {
      const bounds = root.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;

      items.forEach((item) => {
        const speed = Number(item.dataset.float || 12);
        item.style.transform = `translate3d(${(x / bounds.width) * speed}px, ${(y / bounds.height) * speed - 6}px, 0)`;
      });
    });

    root.addEventListener("mouseleave", () => {
      items.forEach((item) => {
        item.style.transform = "translate3d(0, 0, 0)";
      });
    });
  });
}

function initForms() {
  document.querySelectorAll("[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const message = form.querySelector(".form-message");

      if (message) {
        message.textContent = "Demo form submitted successfully.";
      }

      form.reset();
    });
  });
}

function renderProductGrid(target, options = {}) {
  if (!target) {
    return;
  }

  const sortValue = options.sort || "default";
  const list = [...products];

  if (sortValue === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (sortValue === "price-low") {
    list.sort((a, b) => a.price - b.price);
  }

  if (sortValue === "price-high") {
    list.sort((a, b) => b.price - a.price);
  }

  target.innerHTML = list.map((product) => `
    <article class="product-card">
      <a class="product-card__media" href="product.html?id=${product.id}">
        <img src="${product.image}" alt="${product.name}">
        <span class="product-card__overlay">
          <span class="product-card__plus" aria-hidden="true">+</span>
        </span>
      </a>
      <a class="product-card__name" href="product.html?id=${product.id}">${product.name}</a>
      <p class="product-card__price">${product.priceLabel}</p>
    </article>
  `).join("");
}

function renderMenuTextGrid(target, options = {}) {
  if (!target) {
    return;
  }

  const sortValue = options.sort || "default";
  const list = [...products];

  if (sortValue === "name") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (sortValue === "price-low") {
    list.sort((a, b) => a.price - b.price);
  }

  if (sortValue === "price-high") {
    list.sort((a, b) => b.price - a.price);
  }

  target.innerHTML = list.map((product) => `
    <article class="menu-item">
      <a class="menu-item__name" href="product.html?id=${product.id}">${product.name}</a>
      <p class="menu-item__price">${product.priceLabel}</p>
    </article>
  `).join("");
}

function initListings() {
  const grid = document.querySelector("[data-product-grid]");
  const menuGrid = document.querySelector("[data-menu-grid]");
  const sort = document.querySelector("[data-listing-sort]");
  const result = document.querySelector("[data-product-count]");

  if (!grid && !menuGrid) {
    return;
  }

  const render = () => {
    const sortValue = sort ? sort.value : "default";
    if (grid) {
      renderProductGrid(grid, { sort: sortValue });
    }
    if (menuGrid) {
      renderMenuTextGrid(menuGrid, { sort: sortValue });
    }

    if (result) {
      result.textContent = `Showing all ${products.length} results`;
    }
  };

  render();

  if (sort) {
    sort.addEventListener("change", render);
  }
}

function initProductPage() {
  const page = document.querySelector("[data-product-page]");

  if (!page) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const product = findProduct(params.get("id")) || products[0];
  const title = document.querySelector("[data-product-title]");
  const description = document.querySelector("[data-product-description]");
  const image = document.querySelector("[data-product-image]");
  const meta = document.querySelector("[data-product-meta]");
  const price = document.querySelector("[data-product-price]");
  const optionSelect = document.querySelector("[data-product-option]");
  const addButton = document.querySelector("[data-add-to-cart]");
  const quantityInput = document.querySelector("[data-product-quantity]");
  const breadcrumb = document.querySelector("[data-product-breadcrumb]");
  const notice = document.querySelector("[data-notice]");
  const noticeText = document.querySelector("[data-notice-text]");
  const clearButton = document.querySelector("[data-clear-option]");

  title.textContent = product.name;
  description.innerHTML = `<strong>${product.description.split(".")[0]}.</strong> ${product.description.split(".").slice(1).join(".").trim()}`;
  image.src = product.image;
  image.alt = product.name;
  meta.textContent = product.options.map((option) => option.label).join(", ");
  price.textContent = money(product.price);
  breadcrumb.textContent = `Home / ${product.category} / ${product.name}`;

  optionSelect.innerHTML = `
    <option value="">Choose an option</option>
    ${product.options.map((option) => `<option value="${option.label}">${option.label}</option>`).join("")}
  `;

  optionSelect.addEventListener("change", () => {
    const selected = product.options.find((option) => option.label === optionSelect.value);
    price.textContent = selected ? money(selected.price) : money(product.price);
  });

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      optionSelect.value = "";
      price.textContent = money(product.price);
    });
  }

  addButton.addEventListener("click", () => {
    const selected = product.options.find((option) => option.label === optionSelect.value);

    if (!selected) {
      window.alert("Please select some product options before adding this product to your cart.");
      return;
    }

    const quantity = Math.max(1, Number(quantityInput.value) || 1);

    addToCart({
      id: product.id,
      name: product.name,
      image: product.image,
      option: selected.label,
      quantity,
      unitPrice: selected.price
    });

    if (notice && noticeText) {
      noticeText.textContent = `"${product.name}" has been added to your cart.`;
      notice.classList.add("is-visible");
    }
  });
}

function renderCart() {
  const table = document.querySelector("[data-cart-table]");
  const subtotalNode = document.querySelector("[data-cart-subtotal]");
  const totalNode = document.querySelector("[data-cart-total]");
  const quantityInputs = document.querySelectorAll("[data-cart-quantity]");

  if (!table) {
    return;
  }

  const cart = getCart();

  if (!cart.length) {
    table.innerHTML = `<div class="cart-row"><div></div><div>Your cart is empty. Start with <a href="products.html">Order Online</a>.</div></div>`;
    if (subtotalNode) subtotalNode.textContent = "$0.00";
    if (totalNode) totalNode.textContent = "$0.00";
    return;
  }

  table.innerHTML = cart.map((item, index) => `
    <div class="cart-row">
      <button class="cart-remove" type="button" data-remove-index="${index}" aria-label="Remove item">&times;</button>
      <div class="cart-row__product">
        <img src="${item.image}" alt="${item.name}">
        <div>
          <div>${item.name} - ${item.option}</div>
        </div>
      </div>
      <div>${money(item.unitPrice)}</div>
      <div>
        <input class="product-quantity" type="number" min="1" value="${item.quantity}" data-cart-quantity="${index}">
      </div>
      <div>${money(item.unitPrice * item.quantity)}</div>
    </div>
  `).join("");

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingMode = document.querySelector('input[name="shipping"]:checked')?.value || "flat";
  const shipping = shippingMode === "pickup" ? 0 : 5;

  if (subtotalNode) subtotalNode.textContent = money(subtotal);
  if (totalNode) totalNode.textContent = money(subtotal + shipping);

  document.querySelectorAll("[data-remove-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextCart = getCart();
      nextCart.splice(Number(button.dataset.removeIndex), 1);
      setCart(nextCart);
      renderCart();
    });
  });

  document.querySelectorAll("[data-cart-quantity]").forEach((input) => {
    input.addEventListener("change", () => {
      const nextCart = getCart();
      const index = Number(input.dataset.cartQuantity);
      nextCart[index].quantity = Math.max(1, Number(input.value) || 1);
      setCart(nextCart);
      renderCart();
    });
  });
}

function initCartPage() {
  const page = document.querySelector("[data-cart-page]");

  if (!page) {
    return;
  }

  renderCart();

  document.querySelectorAll('input[name="shipping"]').forEach((radio) => {
    radio.addEventListener("change", renderCart);
  });

  const updateButton = document.querySelector("[data-update-cart]");
  const couponButton = document.querySelector("[data-apply-coupon]");

  if (updateButton) {
    updateButton.addEventListener("click", renderCart);
  }

  if (couponButton) {
    couponButton.addEventListener("click", () => {
      window.alert("Coupon support can be connected later. This demo cart is front-end only.");
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  initReveal();
  initLoadAnimations();
  initNav();
  initAuthNav();
  initFloating();
  initForms();
  initListings();
  initProductPage();
  initCartPage();
});
