const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatDate(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return "";
  return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function setDefaultDates() {
  const checkin = $("input[name='checkin']");
  const checkout = $("input[name='checkout']");
  if (!checkin || !checkout) return;

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (!checkin.value) checkin.valueAsDate = today;
  if (!checkout.value) checkout.valueAsDate = tomorrow;

  // Prevent invalid range: checkout before checkin
  checkin.addEventListener("change", () => {
    if (!checkin.valueAsDate || !checkout.valueAsDate) return;
    if (checkout.valueAsDate <= checkin.valueAsDate) {
      const next = new Date(checkin.valueAsDate);
      next.setDate(next.getDate() + 1);
      checkout.valueAsDate = next;
    }
  });
}

function setupHeaderNav() {
  const toggle = $("[data-nav-toggle]");
  const links = $("[data-nav-links]");
  if (!toggle || !links) return;

  const setOpen = (open) => {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  };

  toggle.addEventListener("click", () => {
    setOpen(!links.classList.contains("is-open"));
  });

  // Close when clicking a link (mobile)
  links.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    setOpen(false);
  });

  // Close on escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

function setupDynamicYear() {
  const y = $("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());
}

function showToast(type, message) {
  const toast = $("[data-toast]");
  if (!toast) return;
  toast.hidden = false;
  toast.className = `form-toast ${type}`;
  toast.textContent = message;
}

function normalizePhone(raw) {
  const digits = String(raw || "").replace(/[^\d+]/g, "");
  if (!digits) return "";
  // Keep leading + if present, otherwise just digits.
  return digits.startsWith("+") ? digits : digits.replace(/[^\d]/g, "");
}

function setupQuickLinks() {
  // Replace these with real data when launching
  const phoneE164 = "+79189099300";
  const whatsappPhone = "79189099300"; // WhatsApp uses digits only
  const mapsUrl = "https://yandex.ru/maps/"; // replace with your actual map link
  const policyUrl = "#"; // replace with your policy page

  $$("[data-phone]").forEach((a) => a.setAttribute("href", `tel:${phoneE164}`));

  const wa = $("[data-whatsapp]");
  if (wa) wa.setAttribute("href", `https://wa.me/${whatsappPhone}`);

  const maps = $("[data-maps]");
  if (maps) maps.setAttribute("href", mapsUrl);

  const policy = $("[data-policy]");
  if (policy) policy.setAttribute("href", policyUrl);
}

function buildBookingMessage(data) {
  const parts = [];
  parts.push("Заявка на бронирование");
  parts.push(`Заезд: ${data.checkinText || "—"}`);
  parts.push(`Выезд: ${data.checkoutText || "—"}`);
  parts.push(`Гости: ${data.guests || "—"}`);
  parts.push(`Номер: ${data.room || "Любой"}`);
  parts.push(`Контакт: ${data.phone || "—"}`);
  if (data.comment) parts.push(`Комментарий: ${data.comment}`);
  return parts.join("\n");
}

function setupBookingForm() {
  const form = $("[data-booking-form]");
  if (!form) return;

  // Change this to your WhatsApp number when deploying
  const whatsappPhone = "79189099300";

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(form);
    const checkin = fd.get("checkin");
    const checkout = fd.get("checkout");
    const guests = fd.get("guests");
    const room = fd.get("room");
    const phoneRaw = fd.get("phone");
    const comment = String(fd.get("comment") || "").trim();

    const checkinDate = checkin ? new Date(String(checkin)) : null;
    const checkoutDate = checkout ? new Date(String(checkout)) : null;

    const data = {
      checkinText: checkinDate ? formatDate(checkinDate) : "",
      checkoutText: checkoutDate ? formatDate(checkoutDate) : "",
      guests: guests ? String(guests) : "",
      room: room ? String(room) : "",
      phone: normalizePhone(phoneRaw),
      comment,
    };

    if (!data.phone) {
      showToast("error", "Укажите телефон или WhatsApp, чтобы мы могли подтвердить бронь.");
      return;
    }

    const message = buildBookingMessage(data);
    const waUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;

    showToast("success", "Готово. Сейчас откроем WhatsApp с вашим сообщением — нажмите «Отправить».");
    window.open(waUrl, "_blank", "noopener,noreferrer");

    // Keep values (often useful). If you prefer reset, uncomment:
    // form.reset();
  });
}

function setupSmoothAnchorOffset() {
  // Sticky header may overlap anchor targets on some browsers.
  // Add a minimal scroll margin via JS for sections when supported.
  $$("section[id]").forEach((el) => {
    el.style.scrollMarginTop = "84px";
  });
}

setupHeaderNav();
setupDynamicYear();
setDefaultDates();
setupQuickLinks();
setupBookingForm();
setupSmoothAnchorOffset();
