// Theme preference: "light", "dark" or "system" (follow the device).
// index.html applies the saved choice before first paint; this keeps it in sync after.
const KEY = "theme";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

export const getTheme = () => {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
};

const applyTheme = (theme) => {
  const dark = theme === "dark" || (theme === "system" && systemDark.matches);
  document.documentElement.classList.toggle("dark", dark);
};

export const setTheme = (theme) => {
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // storage unavailable: the choice just lasts for this visit
  }
  applyTheme(theme);
};

// Follow the device while the preference is "system". Call once at startup.
export const watchSystemTheme = () => {
  systemDark.addEventListener("change", () => {
    if (getTheme() === "system") applyTheme("system");
  });
};
