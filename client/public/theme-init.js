try {
  var saved = localStorage.getItem('portfolio-theme')
  document.documentElement.dataset.theme =
    saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
} catch {
}
