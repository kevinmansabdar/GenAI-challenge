// ===== Sticky topbar border on scroll =====
const topbar = document.getElementById("topbar");
const onScroll = () => topbar.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== Theme Toggle (works + saves to localStorage) =====
const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");
const themeLabel = document.getElementById("themeLabel");

function getSystemTheme() {
  return window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme) {
  // Dark sets the attribute (matches CSS: html[data-theme="dark"])
  // Light removes it (uses :root defaults)
  if (theme === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");

  localStorage.setItem("theme", theme);
  if (themeLabel) themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
}

// initial theme: saved > system
applyTheme(localStorage.getItem("theme") || getSystemTheme());

themeBtn.addEventListener("click", () => {
  const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  applyTheme(current === "dark" ? "light" : "dark");
});

// Optional: if user has NOT saved theme manually, follow system changes
const mq = window.matchMedia("(prefers-color-scheme: dark)");
mq.addEventListener?.("change", () => {
  if (!localStorage.getItem("theme")) applyTheme(getSystemTheme());
});

// ===== PDF/Print =====
document.getElementById("printBtn").addEventListener("click", () => window.print());

// ===== Expand/Collapse all =====
const expandBtn = document.getElementById("expandBtn");
const expandLabel = document.getElementById("expandLabel");
const allDetails = () => Array.from(document.querySelectorAll("details"));

let expanded = true;
expandBtn.addEventListener("click", () => {
  expanded = !expanded;
  allDetails().forEach((d) => (d.open = expanded));
  if (expandLabel) expandLabel.textContent = expanded ? "Expand" : "Collapse";
  expandBtn.firstChild.textContent = expanded ? "⤢ " : "⤡ ";
});

// ===== Section Filters =====
const filterButtons = Array.from(document.querySelectorAll(".tag[data-filter]"));
const sections = Array.from(document.querySelectorAll("[data-section]"));

function applyFilters() {
  const active = new Set(
    filterButtons
      .filter((b) => b.getAttribute("aria-pressed") === "true")
      .map((b) => b.dataset.filter)
  );

  sections.forEach((el) => {
    el.style.display = active.has(el.dataset.section) ? "" : "none";
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const isOn = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-pressed", String(!isOn));
    applyFilters();
  });
});
applyFilters();

// ===== Search (filters blocks and expands matches) =====
const search = document.getElementById("search");
const blocks = Array.from(document.querySelectorAll(".resume-block"));
const textOf = (el) => (el.innerText || "").toLowerCase();

function runSearch(q) {
  const query = q.trim().toLowerCase();
  if (!query) {
    blocks.forEach((b) => (b.style.display = ""));
    return;
  }
  blocks.forEach((b) => {
    const hit = textOf(b).includes(query);
    b.style.display = hit ? "" : "none";
    if (hit) b.open = true;
  });
}
search.addEventListener("input", (e) => runSearch(e.target.value));

// Cmd/Ctrl+K focuses search
window.addEventListener("keydown", (e) => {
  const isK = (e.key || "").toLowerCase() === "k";
  if ((e.metaKey || e.ctrlKey) && isK) {
    e.preventDefault();
    search.focus();
  }
});
