// Applique le thème enregistré avant le rendu de React, pour éviter un flash.
try {
  var saved = localStorage.getItem('portfolio-theme')
  document.documentElement.dataset.theme =
    saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
} catch {
  // localStorage indisponible : thème sombre par défaut.
}
