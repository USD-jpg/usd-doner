
const API = "/api/customer";

const $ = (id) => document.getElementById(id);

const loginForm = $("loginForm");
const registerForm = $("registerForm");
const profileSection = $("profileSection");
const accountMessage = $("accountMessage");

function showMessage(message, error = false) {
  if (!accountMessage) return;
  accountMessage.textContent = message;
  accountMessage.style.color = error ? "#e53935" : "#20a464";
}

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
    throw new Error(data.error || "Қате пайда болды");
  }

  return data;
}

function showProfile(customer) {
  if (loginForm) loginForm.hidden = true;
  if (registerForm) registerForm.hidden = true;
  if (profileSection) profileSection.hidden = false;

  if ($("profileName")) {
    $("profileName").textContent = customer.name || "Қолданушы";
  }

  if ($("profilePhone")) {
    $("profilePhone").textContent = customer.phone || "Телефон көрсетілмеген";
  }

  loadOrders();
}

function showLogin() {
  if (profileSection) profileSection.hidden = true;
  if (loginForm) loginForm.hidden = false;
  if (registerForm) registerForm.hidden = true;
}

function showRegister() {
  if (profileSection) profileSection.hidden = true;
  if (loginForm) loginForm.hidden = true;
  if (registerForm) registerForm.hidden = false;
}

// Тіркелу
if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage("Аккаунт жасалып жатыр...");

    const name = $("registerName")?.value.trim();
    const phone = $("registerPhone")?.value.trim();
    const password = $("registerPassword")?.value;
    const referralCode = $("registerReferral")?.value.trim();

    try {
      const data = await apiRequest(`${API}/register`, {
        method: "POST",
        body: JSON.stringify({
          name,
          phone,
          password,
          referralCode
        })
      });

      showMessage("Аккаунт сәтті ашылды!");
      showProfile(data.customer);
    } catch (error) {
      showMessage(error.message, true);
    }
  });
}

// Аккаунтқа кіру
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage("Аккаунтқа кіріп жатыр...");

    const phone = $("loginPhone")?.value.trim();
    const password = $("loginPassword")?.value;

    try {
      const data = await apiRequest(`${API}/login`, {
        method: "POST",
        body: JSON.stringify({ phone, password })
      });

      showMessage("Сәтті кірдіңіз!");
      showProfile(data.customer);
    } catch (error) {
      showMessage(error.message, true);
    }
  });
}

// Тапсырыстар тарихы
async function loadOrders() {
  const ordersList = $("ordersList");
  if (!ordersList) return;

  ordersList.textContent = "Тапсырыстар жүктелуде...";

  try {
    const orders = await apiRequest(`${API}/orders`);
    ordersList.replaceChildren();

    if (!orders.length) {
      ordersList.textContent = "Әзірге тапсырыстарыңыз жоқ.";
      return;
    }

    orders.forEach((order) => {
      const item = document.createElement("div");
      item.className = "account-order";

      const code = document.createElement("strong");
      code.textContent = order.order_code;

      const total = document.createElement("p");
      total.textContent = `${Number(order.total).toLocaleString("kk-KZ")} ₸`;

      const status = document.createElement("p");
      const labels = {
        pending: "Төлем күтілуде",
        paid: "Төлем қабылданды",
        preparing: "Дайындалуда",
        on_delivery: "Жеткізу үстінде",
        delivered: "Жеткізілді"
      };
      status.textContent = labels[order.status] || order.status;

      const date = document.createElement("small");
      date.textContent = order.created_at || "";

      item.append(code, total, status, date);
      ordersList.appendChild(item);
    });
  } catch (error) {
    ordersList.textContent = error.message;
  }
}

// Аккаунттан шығу
const logoutButton = $("logoutButton");

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    try {
      await apiRequest(`${API}/logout`, {
        method: "POST",
        body: JSON.stringify({})
      });

      showLogin();
      showMessage("Аккаунттан шықтыңыз.");
    } catch (error) {
      showMessage(error.message, true);
    }
  });
}

// Бет ашылғанда аккаунтты тексеру
async function checkAccount() {
  try {
    const data = await apiRequest(`${API}/me`);
    showProfile(data.customer);
  } catch {
    showLogin();
  }
}

// Егер account.html ішінде осындай батырмалар болса,
// олар тіркелу мен кіру формаларын ауыстырады.
document.querySelectorAll("[data-account-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.accountTab === "register") {
      showRegister();
    } else {
      showLogin();
    }
    showMessage("");
  });
});

checkAccount();
