
document.addEventListener("DOMContentLoaded", () => {
  const productsBox = document.getElementById("cartProducts");
  const emptyBox = document.getElementById("cartEmpty");
  const totalBox = document.getElementById("cartTotal");
  const form = document.getElementById("checkoutForm");
  const message = document.getElementById("checkoutMessage");
  const submitButton = document.getElementById("checkoutButton");
  const addressGroup = document.getElementById("addressGroup");
  const addressInput = document.getElementById("address");

  let menu = [];

  const style = document.createElement("style");
  style.textContent = `
    .cart-page {background:#101010;min-height:75vh;padding-bottom:80px;}
    .cart-title {
      text-align:center;padding:65px 15px;
      background:radial-gradient(ellipse at center,#401817,#101010 70%);
    }
    .cart-title > span {color:#e5a629;font-size:10px;letter-spacing:4px;font-weight:800;}
    .cart-title h1 {font-size:clamp(35px,6vw,60px);margin:18px 0;font-weight:900;}
    .cart-title h1 em {color:#d71920;font-style:normal;}
    .cart-title p {color:#999;font-size:12px;}
    .cart-layout {
      width:90%;max-width:1150px;margin:40px auto;
      display:grid;grid-template-columns:1.5fr 1fr;gap:30px;align-items:start;
    }
    .cart-top {display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;gap:10px;}
    .cart-top h2,.checkout-box h2 {font-size:17px;font-weight:900;}
    .cart-top a {font-size:11px;color:#e5a629;}
    .cart-item {
      display:flex;align-items:center;justify-content:space-between;
      gap:15px;padding:18px;margin-bottom:12px;
      background:#1d1d1d;border:1px solid #333;border-radius:9px;
    }
    .cart-item h3 {font-size:13px;line-height:1.5;}
    .cart-item small {display:block;color:#999;margin-top:5px;font-size:10px;}
    .cart-item-price {color:#e5a629;font-weight:800;font-size:13px;white-space:nowrap;}
    .cart-controls {display:flex;align-items:center;gap:9px;margin-top:10px;}
    .cart-controls button {
      width:28px;height:28px;background:#303030;border:0;
      color:white;border-radius:5px;font-size:17px;cursor:pointer;
    }
    .cart-controls .remove {color:#ff6565;font-size:12px;width:auto;padding:0 8px;}
    .checkout-box {
      background:#1c1c1c;border:1px solid #383838;
      border-radius:10px;padding:25px;position:sticky;top:15px;
    }
    .checkout-box h2 {margin-bottom:25px;color:#e5a629;}
    .checkout-box label {
      display:block;margin:16px 0 8px;color:#ccc;
      font-size:11px;font-weight:700;
    }
    .checkout-box input,.checkout-box select,.checkout-box textarea {
      width:100%;padding:13px;background:#111;color:white;
      border:1px solid #444;border-radius:5px;font:inherit;font-size:12px;
      outline:none;
    }
    .checkout-box input:focus,.checkout-box select:focus,
    .checkout-box textarea:focus {border-color:#e5a629;}
    .checkout-box textarea {min-height:65px;resize:vertical;}
    .fulfillment-options {display:flex;gap:12px;}
    .fulfillment-options .option {
      flex:1;display:flex;align-items:center;gap:8px;
      padding:12px;background:#111;border:1px solid #444;border-radius:5px;
    }
    .fulfillment-options input {width:auto;accent-color:#d71920;}
    .cart-total {
      display:flex;justify-content:space-between;align-items:center;
      margin-top:25px;padding:20px 0;border-top:1px solid #444;
      color:#ccc;font-size:12px;
    }
    .cart-total strong {color:#e5a629;font-size:22px;}
    #checkoutButton {
      width:100%;padding:17px;background:#d71920;color:white;
      border:0;border-radius:5px;font-weight:900;cursor:pointer;
    }
    #checkoutButton:disabled {opacity:.5;cursor:not-allowed;}
    #checkoutMessage {font-size:12px;line-height:1.7;margin-top:15px;color:#e5a629;}
    #cartEmpty {text-align:center;padding:60px 15px;background:#1c1c1c;border-radius:10px;}
    .empty-icon {font-size:55px;margin-bottom:15px;}
    #cartEmpty h3 {font-size:20px;}
    #cartEmpty p {color:#999;font-size:12px;margin:12px 0 25px;}
    @media(max-width:800px) {
      .cart-layout {grid-template-columns:1fr;width:92%;}
      .checkout-box {position:static;}
    }
    @media(max-width:420px) {
      .cart-item {padding:12px;gap:8px;}
      .cart-item h3 {font-size:11px;}
      .cart-item-price {font-size:11px;}
      .checkout-box {padding:17px;}
    }
  `;
  document.head.appendChild(style);

  function getCart() {
    try {
      const cart = JSON.parse(localStorage.getItem("usd_cart") || "{}");
      return cart && !Array.isArray(cart) && typeof cart === "object"
        ? cart
        : {};
    } catch {
      return {};
    }
  }

  function saveCart(cart) {
    localStorage.setItem("usd_cart", JSON.stringify(cart));
  }

  function money(value) {
    return Number(value || 0).toLocaleString("ru-RU") + " ₸";
  }

  function getTotal(cart) {
    return Object.values(cart).reduce((sum, item) => {
      return sum + Number(item.price || 0) * Number(item.qty || 0);
    }, 0);
  }

  function renderCart() {
    const cart = getCart();
    const entries = Object.entries(cart);

    productsBox.innerHTML = "";

    if (!entries.length) {
      emptyBox.hidden = false;
      form.hidden = true;
      totalBox.textContent = money(0);
      return;
    }

    emptyBox.hidden = true;
    form.hidden = false;

    entries.forEach(([key, item]) => {
      const product = menu.find(p => p.id === item.id);
      const name = product ? product.name : "Тағам";
      const quantity = Number(item.qty || 1);
      const price = Number(item.price || 0);

      const card = document.createElement("div");
      card.className = "cart-item";

      const details = document.createElement("div");

      const title = document.createElement("h3");
      title.textContent = name;

      const variant = document.createElement("small");
      variant.textContent = item.variant
        ? "Нұсқа: " + item.variant
        : "USD Doner";

      const controls = document.createElement("div");
      controls.className = "cart-controls";

      const minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";

      const qty = document.createElement("strong");
      qty.textContent = quantity;

      const plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove";
      remove.textContent = "Өшіру";

      minus.addEventListener("click", () => changeQty(key, -1));
      plus.addEventListener("click", () => changeQty(key, 1));

      remove.addEventListener("click", () => {
        const updated = getCart();
        delete updated[key];
        saveCart(updated);
        renderCart();
      });

      controls.append(minus, qty, plus, remove);
      details.append(title, variant, controls);

      const itemPrice = document.createElement("div");
      itemPrice.className = "cart-item-price";
      itemPrice.textContent = money(price * quantity);

      card.append(details, itemPrice);
      productsBox.appendChild(card);
    });

    totalBox.textContent = money(getTotal(cart));
  }

  function changeQty(key, change) {
    const cart = getCart();
    if (!cart[key]) return;

    cart[key].qty = Number(cart[key].qty) + change;

    if (cart[key].qty <= 0) {
      delete cart[key];
    }

    saveCart(cart);
    renderCart();
  }

  // Жеткізу немесе алып кету
  document.querySelectorAll('input[name="fulfillment"]').forEach(input => {
    input.addEventListener("change", () => {
      const delivery = document.querySelector(
        'input[name="fulfillment"]:checked'
      ).value === "delivery";

      addressGroup.hidden = !delivery;
      addressInput.required = delivery;
    });
  });

  // Мәзірді серверден алу
  async function loadMenu() {
    try {
      const response = await fetch("/api/menu");
      if (!response.ok) throw new Error("Menu error");

      const data = await response.json();

      menu = Array.isArray(data)
        ? data
        : (data.products || data.menu || data.items || []);

      renderCart();
    } catch (error) {
      console.error(error);
      message.textContent = "Мәзірді жүктеу мүмкін болмады.";
      renderCart();
    }
  }

  // Тапсырысты жіберу
  form.addEventListener("submit", async event => {
    event.preventDefault();

    const cart = getCart();
    const entries = Object.values(cart);

    if (!entries.length) {
      message.textContent = "Себет бос!";
      return;
    }

    const fulfillment = document.querySelector(
      'input[name="fulfillment"]:checked'
    ).value;

    const items = entries.map(item => ({
      id: item.id,
      qty: Number(item.qty),
      ...(item.variant ? { variant: item.variant } : {})
    }));

    const body = {
      customerName: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: fulfillment === "delivery"
        ? addressInput.value.trim()
        : "",
      fulfillment,
      items,
      note: document.getElementById("note").value.trim(),
      courierNote: document.getElementById("courierNote").value.trim(),
      paymentMethod: document.getElementById("paymentMethod").value,
      promoCode: document.getElementById("promoCode").value.trim()
    };

    if (!body.customerName || !body.phone) {
      message.textContent = "Атың мен телефон нөміріңді толтыр.";
      return;
    }

    if (fulfillment === "delivery" && !body.address) {
      message.textContent = "Жеткізу мекенжайын енгіз.";
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "ЖІБЕРІЛУДЕ...";
    message.textContent = "";

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Тапсырыс қабылданбады.");
      }

      localStorage.removeItem("usd_cart");

      productsBox.innerHTML = `
        <div style="padding:30px;background:#1c1c1c;border-radius:10px;text-align:center">
          <div style="font-size:45px">✓</div>
          <h2 style="color:#e5a629;margin:15px 0">Тапсырыс қабылданды!</h2>
          <p style="color:#ccc">Тапсырыс нөмірі:</p>
          <h2 style="margin:12px 0">${result.orderCode || "USD"}</h2>
          <p style="color:#aaa">Жалпы сома: ${money(result.total)}</p>
          <p style="color:#aaa;margin-top:10px">Тапсырыс күйі: Күтілуде</p>
          <a href="/" class="primary-btn" style="margin-top:20px">Басты бетке қайту</a>
        </div>
      `;

      form.hidden = true;
      emptyBox.hidden = true;
      totalBox.textContent = money(0);

    } catch (error) {
      message.textContent = error.message || "Қате пайда болды.";
      submitButton.disabled = false;
      submitButton.textContent = "ТАПСЫРЫС БЕРУ →";
    }
  });

  loadMenu();
});
