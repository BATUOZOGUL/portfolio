export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "theme";

/** Runs before the first paint, so a saved light theme never flashes dark. */
export const themeScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.dataset.theme="light"}catch{}`;
