const STORE_IG_HANDLE = "dreams_vibes_store";
const STORE_IG_DM_URL = `https://ig.me/m/${STORE_IG_HANDLE}`;
const STORE_IG_PROFILE_URL = `https://www.instagram.com/${STORE_IG_HANDLE}/`;

const PRODUCTS = [
  {
    id: "live-future",
    name: "Live For The Future Hoodie",
    category: "Pullover Hoodie",
    price: 999,
    image: "assets/hoodie-live-future.jpg",
    description:
      "Warm sand-beige heavyweight fleece pullover with bold chest graphic, kangaroo pocket, and relaxed streetwear fit.",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "brave-boy",
    name: "Brave Boy Graphic Windbreaker",
    category: "Hooded Jacket",
    price: 1499,
    image: "assets/hoodie-braveboy.jpg",
    description:
      "All-over grey & cobalt blue typography hooded jacket with contrast blue hood lining and statement utility pockets.",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "zr-puffer",
    name: "ZR Crimson Quilted Hooded Puffer",
    category: "Puffer Hoodie",
    price: 1499,
    image: "assets/hoodie-red-puffer.jpg",
    description:
      "Vibrant crimson quilted puffer jacket with full zip closure, insulated hood, and lightweight cold-weather warmth.",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: "tim-comix-varsity",
    name: 'Tim Comix "Siempre" Varsity Jacket',
    category: "Varsity Drop",
    price: 1999,
    image: "assets/hoodie-varsity.jpg",
    description:
      "Forest green wool-blend body with cream sleeves, chenille & embroidered patches, striped rib trim, and snap-button front.",
    sizes: ["S", "M", "L", "XL"],
  },
];

let bag = JSON.parse(localStorage.getItem("dvs_bag") || "[]");
let activeFilter = "all";

function saveBag() {
  localStorage.setItem("dvs_bag", JSON.stringify(bag));
  updateBagUI();
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea copy fallback
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function getSelectedSize(productId) {
  const active = document.querySelector(
    `.size-pill.active[data-product="${productId}"]`
  );
  return active ? active.dataset.size : "M";
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const filtered =
    activeFilter === "all"
      ? PRODUCTS
      : PRODUCTS.filter((p) => String(p.price) === String(activeFilter));

  grid.innerHTML = filtered
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-media">
          <span class="category-tag">${product.category}</span>
          <span class="price-tag">₹${product.price.toLocaleString("en-IN")}</span>
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
        </div>
        <div class="product-body">
          <div class="product-title-row">
            <h3 class="product-title">${product.name}</h3>
          </div>
          <p class="product-desc">${product.description}</p>

          <div class="size-row">
            <div class="size-pills" role="group" aria-label="Select size for ${product.name}">
              ${product.sizes
                .map(
                  (size) => `
                  <button
                    type="button"
                    class="size-pill ${size === "M" ? "active" : ""}"
                    data-product="${product.id}"
                    data-size="${size}"
                  >${size}</button>
                `
                )
                .join("")}
            </div>
            <button type="button" class="size-guide-link" data-open-size-guide>
              Size guide
            </button>
          </div>

          <div class="product-actions">
            <button
              type="button"
              class="btn btn-accent"
              data-order-dm="${product.id}"
            >
              Order on IG DM
            </button>
            <button
              type="button"
              class="btn btn-outline"
              data-add-bag="${product.id}"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function updateBagUI() {
  const countEl = document.getElementById("bagCount");
  const itemsEl = document.getElementById("bagItems");
  const totalEl = document.getElementById("bagTotal");

  if (countEl) {
    countEl.textContent = String(bag.length);
  }

  if (!itemsEl || !totalEl) return;

  if (bag.length === 0) {
    itemsEl.innerHTML = `
      <div style="text-align:center; padding: 36px 12px; color: var(--text-muted);">
        <p style="margin:0 0 8px; font-weight:600; color:var(--text);">Your bag is empty</p>
        <p style="margin:0; font-size:0.9rem;">Pick a hoodie and size to build your Instagram DM order.</p>
      </div>
    `;
    totalEl.textContent = "₹0";
    return;
  }

  let total = 0;
  itemsEl.innerHTML = bag
    .map((item, idx) => {
      total += item.price;
      return `
        <div class="bag-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h4>${item.name}</h4>
            <small>Size: ${item.size} • ₹${item.price.toLocaleString("en-IN")}</small>
          </div>
          <button type="button" class="remove-btn" data-remove-bag="${idx}">Remove</button>
        </div>
      `;
    })
    .join("");

  totalEl.textContent = `₹${total.toLocaleString("en-IN")}`;
}

function openDrawer() {
  const drawer = document.getElementById("bagDrawer");
  if (drawer) drawer.classList.add("open");
}

function closeDrawer() {
  const drawer = document.getElementById("bagDrawer");
  if (drawer) drawer.classList.remove("open");
}

function openSizeGuide() {
  const modal = document.getElementById("sizeGuideModal");
  if (modal) modal.classList.add("open");
}

function closeSizeGuide() {
  const modal = document.getElementById("sizeGuideModal");
  if (modal) modal.classList.remove("open");
}

function openDmOrderModal(message) {
  const modal = document.getElementById("dmOrderModal");
  const textarea = document.getElementById("dmOrderTextarea");
  if (!modal || !textarea) {
    window.open(STORE_IG_DM_URL, "_blank", "noopener,noreferrer");
    return;
  }
  textarea.value = message;
  closeDrawer();
  modal.classList.add("open");
  copyText(message).then((copied) => {
    if (copied) {
      showToast("Order message copied! Tap Open Instagram DM & paste.");
    }
  });
}

function closeDmOrderModal() {
  const modal = document.getElementById("dmOrderModal");
  if (modal) modal.classList.remove("open");
}

function orderSingleViaDM(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const size = getSelectedSize(productId);
  const message = `Hey @${STORE_IG_HANDLE}! I want to buy:\n• ${product.name} (Size: ${size}) — ₹${product.price.toLocaleString("en-IN")}\n\nPlease share payment & delivery details.`;
  openDmOrderModal(message);
}

function orderBagViaDM() {
  if (bag.length === 0) {
    showToast("Add at least one item to your bag first.");
    return;
  }
  const total = bag.reduce((sum, item) => sum + item.price, 0);
  const lines = bag
    .map(
      (item, i) =>
        `${i + 1}. ${item.name} (Size: ${item.size}) — ₹${item.price.toLocaleString("en-IN")}`
    )
    .join("\n");
  const message = `Hey @${STORE_IG_HANDLE}! I want to buy these items from my bag:\n${lines}\n\nTotal: ₹${total.toLocaleString("en-IN")}\nPlease confirm availability & shipping details.`;
  openDmOrderModal(message);
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const topic = document.getElementById("contactTopic").value;
    const message = document.getElementById("contactMessage").value.trim();

    if (!name || !message) {
      showToast("Please fill in your name and message.");
      return;
    }

    const dmText = `Hey @${STORE_IG_HANDLE}!\nName: ${name}\nTopic: ${topic}\n\n${message}`;
    const copied = await copyText(dmText);
    showToast(
      copied
        ? "Message copied! Paste it in Instagram DM."
        : "Opening @dreams_vibes_store on Instagram..."
    );
    window.open(STORE_IG_DM_URL, "_blank", "noopener,noreferrer");
  });
}

document.addEventListener("click", (e) => {
  const sizeBtn = e.target.closest(".size-pill");
  if (sizeBtn) {
    const pid = sizeBtn.dataset.product;
    document
      .querySelectorAll(`.size-pill[data-product="${pid}"]`)
      .forEach((btn) => btn.classList.remove("active"));
    sizeBtn.classList.add("active");
    return;
  }

  const filterBtn = e.target.closest(".filter-pill");
  if (filterBtn) {
    activeFilter = filterBtn.dataset.filter;
    document
      .querySelectorAll(".filter-pill")
      .forEach((b) => b.classList.remove("active"));
    filterBtn.classList.add("active");
    renderProducts();
    return;
  }

  const orderDmBtn = e.target.closest("[data-order-dm]");
  if (orderDmBtn) {
    orderSingleViaDM(orderDmBtn.dataset.orderDm);
    return;
  }

  const addBagBtn = e.target.closest("[data-add-bag]");
  if (addBagBtn) {
    const pid = addBagBtn.dataset.addBag;
    const product = PRODUCTS.find((p) => p.id === pid);
    if (!product) return;
    const size = getSelectedSize(pid);
    bag.push({ ...product, size });
    saveBag();
    showToast(`Added ${product.name} (${size}) to bag`);
    openDrawer();
    return;
  }

  const removeBtn = e.target.closest("[data-remove-bag]");
  if (removeBtn) {
    const idx = Number(removeBtn.dataset.removeBag);
    bag.splice(idx, 1);
    saveBag();
    return;
  }

  if (e.target.closest("[data-open-size-guide]")) {
    openSizeGuide();
    return;
  }

  const faqTrigger = e.target.closest(".faq-trigger");
  if (faqTrigger) {
    faqTrigger.parentElement.classList.toggle("open");
  }
});

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  updateBagUI();
  setupContactForm();

  const openBagBtn = document.getElementById("openBagBtn");
  const closeBagBtn = document.getElementById("closeBagBtn");
  const bagDrawer = document.getElementById("bagDrawer");
  const bagOrderDmBtn = document.getElementById("bagOrderDmBtn");
  const closeSizeGuideBtn = document.getElementById("closeSizeGuideBtn");
  const sizeGuideModal = document.getElementById("sizeGuideModal");
  const closeDmOrderBtn = document.getElementById("closeDmOrderBtn");
  const dmOrderModal = document.getElementById("dmOrderModal");
  const dmCopyOpenBtn = document.getElementById("dmCopyOpenBtn");
  const dmCopyOnlyBtn = document.getElementById("dmCopyOnlyBtn");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");

  if (openBagBtn) openBagBtn.addEventListener("click", openDrawer);
  if (closeBagBtn) closeBagBtn.addEventListener("click", closeDrawer);
  if (bagDrawer) {
    bagDrawer.addEventListener("click", (e) => {
      if (e.target === bagDrawer) closeDrawer();
    });
  }

  if (bagOrderDmBtn) bagOrderDmBtn.addEventListener("click", orderBagViaDM);

  if (closeSizeGuideBtn) closeSizeGuideBtn.addEventListener("click", closeSizeGuide);
  if (sizeGuideModal) {
    sizeGuideModal.addEventListener("click", (e) => {
      if (e.target === sizeGuideModal) closeSizeGuide();
    });
  }

  if (closeDmOrderBtn) closeDmOrderBtn.addEventListener("click", closeDmOrderModal);
  if (dmOrderModal) {
    dmOrderModal.addEventListener("click", (e) => {
      if (e.target === dmOrderModal) closeDmOrderModal();
    });
  }
  if (dmCopyOpenBtn) {
    dmCopyOpenBtn.addEventListener("click", async () => {
      const textarea = document.getElementById("dmOrderTextarea");
      const text = textarea ? textarea.value : "";
      await copyText(text);
      showToast("Order copied! Paste it in @dreams_vibes_store DM.");
      window.open(STORE_IG_DM_URL, "_blank", "noopener,noreferrer");
    });
  }
  if (dmCopyOnlyBtn) {
    dmCopyOnlyBtn.addEventListener("click", async () => {
      const textarea = document.getElementById("dmOrderTextarea");
      const text = textarea ? textarea.value : "";
      const copied = await copyText(text);
      showToast(copied ? "Order message copied!" : "Select & copy the text above.");
    });
  }

  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }
});
