import { useSyncExternalStore } from 'react'

const leerTema = () => document.documentElement.dataset.theme || 'light'

function observarTema(avisar) {
  const observador = new MutationObserver(avisar)
  observador.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  return () => observador.disconnect()
}

export default function useTemaActual() {
  return useSyncExternalStore(observarTema, leerTema, () => 'light')
}
