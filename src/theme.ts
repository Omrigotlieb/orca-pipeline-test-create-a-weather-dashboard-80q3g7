/** LocalStorage key for persisting dark mode preference */
const DARK_MODE_STORAGE_KEY = 'darkMode';

/** CSS class applied to document element when dark mode is active */
const DARK_MODE_CLASS = 'dark-mode';

/** Internal state tracking whether dark mode is currently enabled */
let darkModeEnabled = false;

/**
 * Initializes the theme based on persisted localStorage preference.
 * Defaults to light mode if no preference is stored.
 */
export function initTheme(): void {
  const stored = localStorage.getItem(DARK_MODE_STORAGE_KEY);
  darkModeEnabled = stored === 'true';

  applyThemeClass();
}

/**
 * Toggles dark mode on or off and persists the preference to localStorage.
 */
export function toggleDarkMode(): void {
  darkModeEnabled = !darkModeEnabled;
  localStorage.setItem(DARK_MODE_STORAGE_KEY, String(darkModeEnabled));

  applyThemeClass();
}

/**
 * Returns whether dark mode is currently enabled.
 * @returns true if dark mode is active, false otherwise
 */
export function isDarkMode(): boolean {
  return darkModeEnabled;
}

/**
 * Applies or removes the dark-mode CSS class on the document element.
 */
function applyThemeClass(): void {
  if (darkModeEnabled) {
    document.documentElement.classList.add(DARK_MODE_CLASS);
  } else {
    document.documentElement.classList.remove(DARK_MODE_CLASS);
  }
}
