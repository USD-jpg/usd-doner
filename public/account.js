const API = "/api/customer";

const authSection = document.getElementById("authSection");
const profileSection = document.getElementById("profileSection");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const accountMessage = document.getElementById("accountMessage");

const profileName = document.getElementById("profileName");
const profilePhone = document.getElementById("profilePhone");
const ordersList = document.getElementById("ordersList");

const logoutButton = document.getElementById("logoutButton");

// API сұраныстары
async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Қате орын алды. Қайталап көріңіз."
    );
  }

  return data;
}

// Хабарлама көрсету
function showMessage(message, isError = false) {
  accountMessage.textContent = message;
  accountMessage.style.color = isError ? "#ff5555" : "#e5a629";
}

// Кіру формасын көрсету
function showLogin() {
  authSection.hidden = false;
  profileSection.hidden = true;

  loginForm.hidden = false;
  registerForm.hidden = true;

  loginTab.classList.add("active");
  registerTab.classList.remove("active");

  showMessage("");
}

// Тіркелу формасын көрсету
function showRegister() {
  authSection.hidden = false;
  profileSection.hidden = true;

  loginForm.hidden = true;
  registerForm.hidden = false;

  loginTab.classList.remove("active");
  registerTab.classList.add("active");

  showMessage("");
}

// Профильді көрсету
function showProfile(customer) {
  authSection.hidden = true;
  profileSection.hidden = false;

  profileName.textContent =
    "Аты: " + (customer.name || "Клиент");

  profilePhone.textContent =
    "Телефон: " + (customer.phone || "");

  loadOrders();
}

// Тіркелу
registerForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const button = registerForm.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "ТІРКЕЛУ...";

  try {
    const name = document.getElementById("registerName").value.trim();
    const phone = document.getElementById("registerPhone").value.trim();
    const password = document.getElementById("registerPassword").value;
    const referralCode = document.getElementById("registerReferral").value.trim();

    if (password.length < 8) {
      throw new Error("Құпиясөз кемінде 8 таңба болуы керек.");
    }

    const data = await apiRequest(`${API}/register`, {
      method: "POST",
      body: JSON.stringify({
        name,
        phone,
        password,
        referralCode
      })
    });

    if (!data.customer) {
      throw new Error("Аккаунт құрылды, бірақ профиль алынбады. Қайта кіріп көріңіз.");
    }

    registerForm.reset();
    showProfile(data.customer);

  } catch (error) {
    showMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "ТІРКЕЛУ";
  }
});

// Аккаунтқа кіру
loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const button = loginForm.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "КІРУ...";

  try {
    const phone = document.getElementById("loginPhone").value.trim();
    const password = document.getElementById("loginPassword").value;

    const data = await apiRequest(`${API}/login`, {
      method: "POST",
      body: JSON.stringify({
        phone,
        password
      })
    });

    if (!data.customer) {
      throw new Error("Профиль туралы ақпарат алынбады.");
    }

    loginForm.reset();
    showProfile(data.customer);

  } catch (error) {
    showMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "АККАУНТҚА КІРУ";
  }
});

// Тапсырыстарды жүктеу
async function loadOrders() {
  ordersList.textContent = "Тапсырыстар жүктелуде...";

  try {
    const data = await apiRequest(`${API}/orders`);

    const orders = Array.isArray(data) ? data :
      Array.isArray(data.orders) ? data.orders : [];

    ordersList.innerHTML = "";

    if (orders.length === 0) {
      ordersList.textContent = "Әзірге тапсырыстарыңыз жоқ.";
      return;
    }

    orders.forEach(order => {
      const card = document.createElement("div");
      card.className = "account-order";

      const title = document.createElement("strong");
      title.textContent = "Тапсырыс № " + (order.order_code || "—");

      const total = document.createElement("p");
      total.textContent =
        "Сомасы: " + Number(order.total || 0).toLocaleString("kk-KZ") + " ₸";

      const status = document.createElement("p");
      status.textContent = "Мәртебесі: " + (order.status || "Белгісіз");

      const payment = document.createElement("p");
      payment.textContent =
        "Төлем: " + (order.payment_status || "Белгісіз");

      const date = document.createElement("p");

      if (order.created_at) {
        const parsedDate = new Date(order.created_at);
        date.textContent = "Күні: " +
          (isNaN(parsedDate.getTime())
            ? order.created_at
            : parsedDate.toLocaleString("kk-KZ"));
      }

      card.append(title, total, status, payment, date);
      ordersList.appendChild(card);
    });

  } catch (error) {
    ordersList.textContent =
      "Тапсырыстарды жүктеу мүмкін болмады. Кейінірек қайталап көріңіз.";
  }
}

// Аккаунттан шығу
logoutButton.addEventListener("click", async function() {
  logoutButton.disabled = true;
  logoutButton.textContent = "ШЫҒУ...";

  try {
    await apiRequest(`${API}/logout`, {
      method: "POST"
    });

    profileSection.hidden = true;
    loginForm.reset();
    registerForm.reset();

    showLogin();

  } catch (error) {
    alert(error.message);
  } finally {
    logoutButton.disabled = false;
    logoutButton.textContent = "АККАУНТТАН ШЫҒУ";
  }
});

// Кіру және тіркелу батырмалары
loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);

// Бетті ашқанда бұрын кірген аккаунтты тексеру
async function checkSession() {
  try {
    const data = await apiRequest(`${API}/me`);

    if (data.customer) {
      showProfile(data.customer);
    } else {
      showLogin();
    }

  } catch (error) {
    showLogin();
  }
}

// Бастапқы іске қосу
checkSession();
