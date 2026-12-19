// ТехноФікс — скрипти сайту

// ---------- Бургер-меню ----------
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".main-nav");
const desktop = window.matchMedia("(min-width: 801px)");

function setMenu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    setMenu(!nav.classList.contains("open"));
  });
  // Закрити після вибору пункту
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  // Закрити клавішею Esc
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  // Клік поза шапкою закриває меню
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !e.target.closest(".site-header")) setMenu(false);
  });
  // Перехід на широкий екран скидає стан
  const onResize = (mq) => { if (mq.matches) setMenu(false); };
  if (desktop.addEventListener) desktop.addEventListener("change", onResize);
  else desktop.addListener(onResize); // Safari < 14
}

// ---------- Поточний рік у підвалі ----------
const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}

// ---------- Валідація форми заявки ----------
// Правила задані HTML5-атрибутами (required, minlength, pattern, type="email").
// Скрипт лише вирішує, коли показувати помилки, і виводить підсумок.
// Дані нікуди не надсилаються — демонстраційна версія.
const form = document.getElementById("repair-form");
const status = document.getElementById("form-status");

if (form && status) {
  const controls = Array.from(form.querySelectorAll("input, select, textarea"));

  const refresh = (control) => {
    const field = control.closest(".field");
    if (field) field.classList.toggle("has-error", !control.checkValidity());
  };

  controls.forEach((control) => {
    // Помилка з'являється, коли користувач залишив поле
    control.addEventListener("blur", () => {
      control.dataset.touched = "1";
      refresh(control);
    });
    // Після першої помилки перевіряємо «на льоту», щоб вона зникала одразу
    control.addEventListener("input", () => {
      if (control.dataset.touched || form.dataset.submitted) refresh(control);
    });
    control.addEventListener("change", () => {
      control.dataset.touched = "1";
      refresh(control);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.dataset.submitted = "1";
    controls.forEach(refresh);

    if (!form.checkValidity()) {
      const bad = form.querySelectorAll(".field.has-error").length;
      status.className = "form-status error";
      status.textContent = `Заявку не надіслано. Виправте поля з помилками: ${bad}.`;
      controls.find((c) => !c.checkValidity()).focus();
      return;
    }

    const name = form.elements["name"].value.trim();
    form.reset(); // обробник reset очищає статус, тому повідомлення виводимо після нього
    delete form.dataset.submitted;
    controls.forEach((c) => {
      delete c.dataset.touched;
      refresh(c);
    });
    status.className = "form-status success";
    status.textContent = `Дякуємо, ${name}! Заявку прийнято, ми зателефонуємо вам протягом 30 хвилин.`;
  });

  // Кнопка «Очистити» не потрібна, але reset має прибирати помилки
  form.addEventListener("reset", () => {
    status.textContent = "";
    status.className = "form-status";
  });
}
