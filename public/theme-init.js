/* Puts the theme on <html> before the first paint. Load it in <head> with a
   plain <script src>, before the stylesheet. System-owned: apps never edit
   this file. It is the same script as noFlashThemeScript in theme.ts. */
(function(){var t;try{t=localStorage.getItem("enesoglu-theme")}catch{/* storage blocked */}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t})();
