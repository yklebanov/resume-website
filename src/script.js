// Theme toggle. The saved theme is first applied by the inline script in each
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
