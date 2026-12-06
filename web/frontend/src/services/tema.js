const CLAVE_TEMA = 'tat-tema'

export function obtenerTema() {
  try {
    const guardado = localStorage.getItem(CLAVE_TEMA)
    if (guardado === 'claro' || guardado === 'oscuro') return guardado
  } catch {
    // Fall back to the operating system preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'
}

export function aplicarTema(tema) {
  const seleccionado = tema === 'oscuro' ? 'oscuro' : 'claro'
  const raiz = document.documentElement
  if (seleccionado === 'oscuro') {
    raiz.dataset.theme = 'dark'
  } else {
    delete raiz.dataset.theme
  }
  raiz.style.colorScheme = seleccionado === 'oscuro' ? 'dark' : 'light'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = seleccionado === 'oscuro' ? '#101e29' : '#0b3954'
  return seleccionado
}

export function alternarTema() {
  const actual = document.documentElement.style.colorScheme
  const oscuro = actual === 'dark' || (actual !== 'light' && obtenerTema() === 'oscuro')
  const siguiente = aplicarTema(oscuro ? 'claro' : 'oscuro')
  try {
    localStorage.setItem(CLAVE_TEMA, siguiente)
  } catch {
    // Keep the chosen theme for this page when storage is disabled.
  }
  return siguiente
}
