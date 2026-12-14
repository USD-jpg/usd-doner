
document.addEventListener("DOMContentLoaded", () => {
  // Жылдам мәзірге өту
  document.querySelectorAll('a[href="/menu.html"]').forEach(link => {
    link.addEventListener("click", () => {
      link.style.opacity = "0.7";
    });
  });

  // Жыл сайынғы footer датасы
  const footerText = document.querySelector(".footer p");

  if (footerText) {
    footerText.textContent =
      `© ${new Date().getFullYear()} USD Doner. All rights reserved.`;
  }

  // Жария хабарландыруларды алу
  loadAnnouncements();

  // Бөлімдердің біртіндеп көрінуі
  const sections = document.querySelectorAll(
    ".hero-content, .hero-visual, .category-card, .about-content"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    sections.forEach(section => observer.observe(section));
  } else {
    sections.forEach(section => section.classList.add("visible"));
  }
});

// Серверден хабарландыруларды алу
async function loadAnnouncements() {
  try {
    const response = await fetch("/api/public/announcements");

    if (!response.ok) return;

    const data = await response.json();

    const announcements = Array.isArray(data)
      ? data
      : (data.announcements || []);

    if (!announcements.length) return;

    const latest = announcements[0];

    if (!latest || !latest.id) return;

    const seenKey = "usd_seen_announcement_" + latest.id;

    if (localStorage.getItem(seenKey)) return;

    const overlay = document.createElement("div");
    overlay.className = "announcement-overlay";

    overlay.innerHTML = `
      <div class="announcement-box">
        <button class="announcement-close" aria-label="Жабу">×</button>
        <div class="announcement-icon">USD</div>
        <div class="announcement-label">USD DONER NEWS</div>
        <h2></h2>
        <p></p>
        <button class="announcement-ok">Түсінікті</button>
      </div>
    `;

    overlay.querySelector("h2").textContent =
      latest.title || "Хабарландыру";

    overlay.querySelector("p").textContent =
      latest.message || latest.text || "";

    function closeAnnouncement() {
      localStorage.setItem(seenKey, "1");
      overlay.remove();
    }

    overlay.querySelector(".announcement-close")
      .addEventListener("click", closeAnnouncement);

    overlay.querySelector(".announcement-ok")
      .addEventListener("click", closeAnnouncement);

    overlay.addEventListener("click", event => {
      if (event.target === overlay) closeAnnouncement();
    });

    document.body.appendChild(overlay);

  } catch (error) {
    console.log("Хабарландыру жүктелмеді:", error);
  }
}
