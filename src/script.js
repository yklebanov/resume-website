// Theme toggle. The saved theme is first applied by the inline script in the
// page's <head>, so there is no flash of the wrong one.
const root = document.documentElement;
const themeBtn = document.getElementById("theme-btn");

function savedTheme() {
  try {
    return localStorage.getItem("theme") === "light" ? "light" : "dark";
  } catch (err) {
    return root.dataset.theme; // storage is blocked
  }
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  const other = theme === "light" ? "dark" : "light";
  themeBtn.setAttribute("aria-label", `Switch to ${other} theme`);
}

if (themeBtn) {
  applyTheme(savedTheme());

  themeBtn.addEventListener("click", () => {
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    applyTheme(theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (err) {
      // Storage is blocked: the choice lasts until the page is left.
    }
  });

  // The Back button can restore a page as it was before the theme changed.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyTheme(savedTheme());
  });
}

// Pauses and restarts the moving TechStack strip.
const flow = document.getElementById("flow");
const flowBtn = document.getElementById("flow-btn");

if (flow && flowBtn) {
  flowBtn.addEventListener("click", () => {
    flowBtn.textContent = flow.classList.toggle("paused") ? "Play" : "Pause";
  });
}

// Experience: one company at a time. Without JavaScript they are all shown.
const tabs = [...document.querySelectorAll("#tabs [role=tab]")];

function openTab(tab) {
  for (const other of tabs) {
    const open = other === tab;
    other.setAttribute("aria-selected", open);
    other.tabIndex = open ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).classList.toggle("is-open", open);
  }
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => openTab(tab));
  tab.addEventListener("keydown", (event) => {
    const last = tabs.length - 1;
    const next = {
      ArrowDown: i === last ? 0 : i + 1,
      ArrowRight: i === last ? 0 : i + 1,
      ArrowUp: i === 0 ? last : i - 1,
      ArrowLeft: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    openTab(tabs[next]);
    tabs[next].focus();
  });
});

// Draws the line between the pipeline stages when they first come into view.
const pipeline = document.getElementById("pipeline");

if (pipeline) {
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    pipeline.classList.add("is-drawn");
    seen.disconnect();
  });
  seen.observe(pipeline);
}

// Copies the contact email to the clipboard and shows brief feedback on
// the button, then reverts to the original label.
const contactBtn = document.getElementById("contact-btn");

if (contactBtn) {
  const originalLabel = contactBtn.textContent;
  const email = contactBtn.dataset.email;

  contactBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      contactBtn.textContent = "Copied!";
    } catch (err) {
      contactBtn.textContent = "Copy failed";
    } finally {
      setTimeout(() => {
        contactBtn.textContent = originalLabel;
      }, 1500);
    }
  });
}
