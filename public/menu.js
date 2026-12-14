
document.addEventListener("DOMContentLoaded", () => {
  const productsBox = document.getElementById("menuProducts");
  const loading = document.getElementById("menuLoading");
  const errorBox = document.getElementById("menuError");
  const emptyBox = document.getElementById("menuEmpty");
  const countBox = document.getElementById("productCount");
  const titleBox = document.getElementById("categoryTitle");
  const filters = document.querySelectorAll(".menu-filter");

  let allProducts = [];
  let activeCategory = "Барлығы";

  // Мәзір стилі
  const style = document.createElement("style");
  style.textContent = `
    .menu-page { min-height: 75vh; background:#101010; }
    .menu-hero {
      padding:75px 7% 65px;
      text-align:center;
      background:radial-gradient(ellipse at center,#401817,#101010 70%);
    }
    .menu-hero > span {
      color:#e5a629;font-size:11px;font-weight:800;letter-spacing:4px;
    }
    .menu-hero h1 {
      margin:18px 0;font-size:clamp(38px,7vw,68px);
      font-weight:900;
    }
    .menu-hero h1 em {color:#d71920;font-style:normal;}
    .menu-hero p {color:#aaa;font-size:13px;}
    .menu-section {padding:45px 7% 90px;}
    .menu-categories {
      display:flex;gap:10px;overflow-x:auto;padding:8px 0 22px;
      scrollbar-width:thin;
    }
    .menu-filter {
      flex-shrink:0;padding:12px 18px;border:1px solid #444;
      background:#1c1c1c;color:#ddd;border-radius:30px;
      font-size:11px;font-weight:700;cursor:pointer;
    }
    .menu-filter.active,.menu-filter:hover {
      background:#d71920;border-color:#d71920;color:white;
    }
    .menu-heading {
      display:flex;justify-content:space-between;align-items:center;
      margin:25px 0;
    }
    .menu-heading h2 {font-size:23px;font-weight:900;}
    .menu-heading span {color:#999;font-size:12px;}
    .menu-products {
      display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;
    }
    .food-card {
      overflow:hidden;background:#1b1b1b;border:1px solid #303030;
      border-radius:12px;transition:.25s;
    }
    .food-card:hover {transform:translateY(-5px);border-color:#e5a629;}
    .food-image {
      height:190px;background:#29221d;position:relative;
      display:flex;align-items:center;justify-content:center;
      overflow:hidden;
    }
    .food-image img {width:100%;height:100%;object-fit:cover;}
    .food-image .food-placeholder {font-size:55px;}
    .food-hit {
      position:absolute;top:12px;left:12px;background:#d71920;
      padding:7px 10px;border-radius:4px;font-size:9px;font-weight:800;
    }
    .food-info {padding:17px;}
    .food-info h3 {font-size:15px;line-height:1.5;}
    .food-description {
      color:#999;font-size:11px;line-height:1.6;margin-top:8px;
      min-height:35px;
    }
    .food-bottom {
      display:flex;justify-content:space-between;align-items:center;
      gap:8px;margin-top:16px;flex-wrap:wrap;
    }
    .food-price {color:#e5a629;font-weight:900;font-size:17px;}
    .food-variant {
      width:100%;padding:10px;background:#252525;color:white;
      border:1px solid #444;border-radius:5px;margin-top:12px;
    }
    .food-add {
      border:0;background:#d71920;color:white;padding:11px 15px;
      border-radius:5px;font-size:11px;font-weight:800;cursor:pointer;
    }
    .food-add:active {transform:scale(.96);}
    .menu-message {
      text-align:center;padding:45px 10px;color:#aaa;font-size:13px;
    }
    @media(max-width:850px) {
      .menu-products {grid-template-columns:repeat(2,minmax(0,1fr));}
      .menu-section {padding-left:5%;padding-right:5%;}
    }
    @media(max-width:520px) {
      .menu-products {grid-template-columns:1fr 1fr;gap:10px;}
      .food-image {height:135px;}
      .food-info {padding:11px;}
      .food-info h3 {font-size:12px;}
      .food-description {font-size:10px;}
      .food-price {font-size:14px;}
      .food-add {padding:10px;font-size:10px;}
      .menu-heading h2 {font-size:18px;}
    }
  `;
  document.head.appendChild(style);

  // Баға форматы
  function money(value) {
    return Number(value || 0).toLocaleString("ru-RU") + " ₸";
  }

  // Санатты сәйкестендіру
  function normalizeCategory(category) {
    if (category === "Сеттер") return "Сеты";
    return category;
  }

  // Мәзірді серверден алу
  async function loadMenu() {
    try {
      const response = await fetch("/api/menu");

      if (!response.ok) throw new Error("Menu loading failed");

      const data = await response.json();

      allProducts = Array.isArray(data)
        ? data
        : (data.products || data.menu || data.items || []);

      loading.hidden = true;

      if (!allProducts.length) {
        emptyBox.hidden = false;
        return;
      }

      // Сілтемедегі санатты оқу
      const params = new URLSearchParams(location.search);
      const requestedCategory = normalizeCategory(
        params.get("category") || "Барлығы"
      );

      const exists = [...filters].some(
        button => normalizeCategory(button.dataset.category) === requestedCategory
      );

      if (exists) activeCategory = requestedCategory;

      updateActiveButton();
      renderProducts();

    } catch (error) {
      console.error(error);
      loading.hidden = true;
      errorBox.hidden = false;
    }
  }

  // Белсенді батырма
  function updateActiveButton() {
    filters.forEach(button => {
      const category = normalizeCategory(button.dataset.category);
      button.classList.toggle("active", category === activeCategory);
    });
  }

  // Тағамдарды көрсету
  function renderProducts() {
    productsBox.innerHTML = "";

    const filtered = activeCategory === "Барлығы"
      ? allProducts
      : allProducts.filter(product =>
          normalizeCategory(product.category) === activeCategory
        );

    titleBox.textContent = activeCategory === "Барлығы"
      ? "Барлық тағамдар"
      : activeCategory;

    countBox.textContent = filtered.length + " тағам";

    emptyBox.hidden = filtered.length !== 0;

    filtered.forEach(product => {
      const card = document.createElement("article");
      card.className = "food-card";

      const imageBox = document.createElement("div");
      imageBox.className = "food-image";

      if (product.image) {
        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name || "USD Doner тағамы";
        img.loading = "lazy";
        img.onerror = () => {
          img.remove();
          imageBox.innerHTML = '<span class="food-placeholder">🍽️</span>';
        };
        imageBox.appendChild(img);
      } else {
        imageBox.innerHTML = '<span class="food-placeholder">🍽️</span>';
      }

      if (product.hit) {
        const hit = document.createElement("span");
        hit.className = "food-hit";
        hit.textContent = "ХИТ";
        imageBox.appendChild(hit);
      }

      const info = document.createElement("div");
      info.className = "food-info";

      const name = document.createElement("h3");
      name.textContent = product.name || "Тағам";

      const description = document.createElement("p");
      description.className = "food-description";
      description.textContent = product.description || "";

      const variantSelect = document.createElement("select");
      variantSelect.className = "food-variant";

      const variants = Array.isArray(product.variants)
        ? product.variants
        : [];

      variants.forEach(variant => {
        const option = document.createElement("option");
        option.value = variant.name;
        option.textContent = variant.name + " — " + money(variant.price);
        option.dataset.price = variant.price;
        variantSelect.appendChild(option);
      });

      if (!variants.length) {
        variantSelect.hidden = true;
      }

      const bottom = document.createElement("div");
      bottom.className = "food-bottom";

      const price = document.createElement("span");
      price.className = "food-price";

      function currentPrice() {
        if (variants.length) {
          return Number(variantSelect.selectedOptions[0].dataset.price);
        }
        return Number(product.price || 0);
      }

      function updatePrice() {
        price.textContent = money(currentPrice());
      }

      variantSelect.addEventListener("change", updatePrice);
      updatePrice();

      const addButton = document.createElement("button");
      addButton.className = "food-add";
      addButton.textContent = "＋ Қосу";

      addButton.addEventListener("click", () => {
        addToCart(product, variants.length
          ? variantSelect.value
          : "");
      });

      bottom.append(price, addButton);
      info.append(name, description, variantSelect, bottom);
      card.append(imageBox, info);
      productsBox.appendChild(card);
    });
  }

  // Себетке қосу
  function addToCart(product, variantName) {
    const variant = (product.variants || []).find(
      item => item.name === variantName
    );

    const price = variant
      ? Number(variant.price)
      : Number(product.price || 0);

    const key = product.id + "|" + variantName;

    let cart = {};

    try {
      cart = JSON.parse(localStorage.getItem("usd_cart") || "{}");
      if (!cart || Array.isArray(cart) || typeof cart !== "object") {
        cart = {};
      }
    } catch {
      cart = {};
    }

    if (cart[key]) {
      cart[key].qty += 1;
    } else {
      cart[key] = {
        id: product.id,
        variant: variantName,
        price: price,
        qty: 1
      };
    }

    localStorage.setItem("usd_cart", JSON.stringify(cart));

    const oldText = document.activeElement?.textContent;
    const button = [...document.querySelectorAll(".food-add")]
      .find(item => item === document.activeElement);

    if (button) {
      button.textContent = "✓ Қосылды";
      setTimeout(() => button.textContent = "＋ Қосу", 1000);
    }

    alert(product.name + " себетке қосылды!");
  }

  // Санат батырмалары
  filters.forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = normalizeCategory(button.dataset.category);
      updateActiveButton();
      renderProducts();
    });
  });

  loadMenu();
});
