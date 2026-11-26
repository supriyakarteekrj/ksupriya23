// Menu items are kept in one place so they are easy to add or edit.
const menuItems = [
  {
    id: 1,
    name: "Garden Glow Bowl",
    category: "Veg",
    price: 249,
    description: "Seasonal greens, avocado, grains & a lemony dressing.",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
    alt: "Fresh green salad bowl with vegetables",
    tag: "BESTSELLER"
  },
  {
    id: 2,
    name: "Creamy Tomato Pasta",
    category: "Veg",
    price: 289,
    description: "Slow-simmered tomato sauce, basil & parmesan.",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80",
    alt: "Pasta with herbs and tomato sauce",
    tag: "COMFORT FOOD"
  },
  {
    id: 3,
    name: "Sunday Roast Chicken",
    category: "Non-Veg",
    price: 359,
    description: "Herb-roasted chicken, buttery mash & pan gravy.",
    image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80",
    alt: "Roasted chicken served with vegetables",
    tag: "CHEF'S PICK"
  },
  {
    id: 4,
    name: "Crispy Fish Tacos",
    category: "Non-Veg",
    price: 329,
    description: "Golden fish, crunchy slaw & a zingy lime crema.",
    image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=800&q=80",
    alt: "Fresh tacos topped with slaw and herbs",
    tag: "FAN FAVOURITE"
  },
  {
    id: 5,
    name: "Chocolate Cloud Cake",
    category: "Desserts",
    price: 189,
    description: "A soft, rich chocolate cake with vanilla cream.",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80",
    alt: "Chocolate layer cake with frosting",
    tag: "SWEET THING"
  },
  {
    id: 6,
    name: "Berry Cheesecake",
    category: "Desserts",
    price: 199,
    description: "Creamy cheesecake, buttery crumb & berry compote.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80",
    alt: "Cheesecake topped with fresh berries",
    tag: "MADE WITH LOVE"
  }
];

const cart = new Map();
const favourites = new Set();
let activeCategory = "All";
let showFavouritesOnly = false;
let promoApplied = false;

const menuGrid = document.querySelector("#menu-grid");
const searchInput = document.querySelector("#food-search");
const emptyState = document.querySelector("#empty-state");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const orderItemLabel = document.querySelector("#order-item-label");
const subtotalElement = document.querySelector("#subtotal");
const discountRow = document.querySelector("#discount-row");
const discountAmountElement = document.querySelector("#discount-amount");
const totalElement = document.querySelector("#total");
const promoInput = document.querySelector("#promo-code");
const promoMessage = document.querySelector("#promo-message");

function formatPrice(amount) {
  return `₹${amount}`;
}

function renderMenu() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm);
    const matchesFavourites = !showFavouritesOnly || favourites.has(item.id);
    return matchesCategory && matchesSearch && matchesFavourites;
  });

  menuGrid.innerHTML = filteredItems.map((item) => `
    <article class="food-card">
      <div class="food-image-wrap">
        <img src="${item.image}" alt="${item.alt}" loading="lazy">
        <span class="food-tag">${item.tag}</span>
        <button class="favorite-button ${favourites.has(item.id) ? "is-favorite" : ""}"
          type="button" data-favourite="${item.id}"
          aria-label="${favourites.has(item.id) ? "Remove" : "Add"} ${item.name} ${favourites.has(item.id) ? "from" : "to"} favourites"
          aria-pressed="${favourites.has(item.id)}">♡</button>
      </div>
      <div class="food-info">
        <div class="food-title-row"><h3>${item.name}</h3><span class="food-price">${formatPrice(item.price)}</span></div>
        <p class="food-description">${item.description}</p>
        <button class="add-button" type="button" data-add="${item.id}"><span aria-hidden="true">＋</span> Add to basket</button>
      </div>
    </article>
  `).join("");

  emptyState.hidden = filteredItems.length > 0;
  menuGrid.hidden = filteredItems.length === 0;
  document.querySelector("#wishlist-count").textContent = favourites.size;
}

function renderCart() {
  const entries = Array.from(cart.entries());
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return sum + item.price * quantity;
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;

  cartCount.textContent = itemCount;
  orderItemLabel.textContent = itemCount === 0
    ? "A good choice starts here"
    : `${itemCount} delicious ${itemCount === 1 ? "item" : "items"}`;
  cartItems.innerHTML = entries.length === 0
    ? '<p class="cart-empty">Your basket is waiting for something lovely.</p>'
    : entries.map(([id, quantity]) => {
      const item = menuItems.find((menuItem) => menuItem.id === id);
      return `
        <div class="cart-line">
          <div><div class="cart-line-name">${item.name}</div>
          <div class="cart-line-detail">${quantity} × ${formatPrice(item.price)}</div></div>
          <button class="remove-item" type="button" data-remove="${id}" aria-label="Remove ${item.name} from basket">×</button>
        </div>
      `;
    }).join("");
  subtotalElement.textContent = formatPrice(subtotal);
  discountRow.hidden = discount === 0;
  discountAmountElement.textContent = `−${formatPrice(discount)}`;
  totalElement.textContent = formatPrice(subtotal - discount);
}

document.querySelector("#menu-grid").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favouriteButton = event.target.closest("[data-favourite]");

  if (addButton) {
    const id = Number(addButton.dataset.add);
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    addButton.textContent = "✓ Added to basket";
    window.setTimeout(() => {
      if (addButton.isConnected) addButton.innerHTML = '<span aria-hidden="true">＋</span> Add to basket';
    }, 900);
  }

  if (favouriteButton) {
    const id = Number(favouriteButton.dataset.favourite);
    if (favourites.has(id)) favourites.delete(id);
    else favourites.add(id);
    renderMenu();
    document.querySelector("#wishlist-filter").classList.toggle("active", showFavouritesOnly);
  }
});

cartItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;
  cart.delete(Number(removeButton.dataset.remove));
  renderCart();
});

document.querySelectorAll(".filter-button[data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    showFavouritesOnly = false;
    document.querySelectorAll(".filter-button[data-category]").forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelector("#wishlist-filter").classList.remove("active");
    document.querySelector("#wishlist-filter").setAttribute("aria-pressed", "false");
    renderMenu();
  });
});

document.querySelector("#wishlist-filter").addEventListener("click", (event) => {
  showFavouritesOnly = !showFavouritesOnly;
  event.currentTarget.classList.toggle("active", showFavouritesOnly);
  event.currentTarget.setAttribute("aria-pressed", String(showFavouritesOnly));
  document.querySelectorAll(".filter-button[data-category]").forEach((button) => {
    button.classList.remove("active");
    button.setAttribute("aria-pressed", "false");
  });
  renderMenu();
});

searchInput.addEventListener("input", renderMenu);

document.querySelector("#apply-promo").addEventListener("click", () => {
  const code = promoInput.value.trim().toUpperCase();
  promoMessage.classList.remove("error");
  if (code === "WARM10") {
    promoApplied = true;
    promoMessage.textContent = "Lovely! 10% off has been added to your order.";
  } else {
    promoApplied = false;
    promoMessage.classList.add("error");
    promoMessage.textContent = code ? "That code doesn't look right. Try WARM10." : "Enter a promo code to apply it.";
  }
  renderCart();
});

document.querySelector("#order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const formMessage = document.querySelector("#form-message");
  formMessage.classList.remove("error");
  if (cart.size === 0) {
    formMessage.classList.add("error");
    formMessage.textContent = "Your basket is empty. Add a dish from the menu before sending your order.";
    document.querySelector("#menu").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const customerName = document.querySelector("#customer-name").value.trim();
  formMessage.textContent = `Thanks, ${customerName}! Your order request is ready. We'll be in touch soon.`;
  event.currentTarget.reset();
  cart.clear();
  promoApplied = false;
  promoInput.value = "";
  promoMessage.textContent = "";
  renderCart();
});

const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelector("#nav-links");
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navLinks.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
});

renderMenu();
renderCart();
