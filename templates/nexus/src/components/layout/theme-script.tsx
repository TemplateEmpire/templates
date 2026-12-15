// Blocking inline script — runs before paint to prevent FOUC.
// Reads stored 'theme' from localStorage and applies data-theme attribute.
// Script content is static and accepts an optional CSP nonce.
// Design-system §6: data-theme on <html>, key "theme", values "dark" | "light".
// Admin Dashboard (Nexus) defaults to dark.

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme")||"dark";var r=t;if(t==="system"){r=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",r)}catch(e){}})()`

interface ThemeScriptProps {
  nonce?: string;
}

export function ThemeScript({ nonce }: ThemeScriptProps) {
  return <script suppressHydrationWarning nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}
