const icons = {
  comida: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M8 8v8m8-8v8" />
    </>
  ),
  guia: (
    <>
      <circle cx="12" cy="5" r="3" />
      <path d="M5 21v-6a7 7 0 0 1 14 0v6M9 15h6" />
    </>
  ),
  recorrido: (
    <>
      <path d="M3 20 8 3l4 10 4-6 5 13H3Z" />
    </>
  ),
  transporte: (
    <>
      <rect x="3" y="5" width="18" height="13" rx="2" />
      <path d="M3 12h18M7 18v3m10-3v3M7 9h3m4 0h3" />
    </>
  ),
  hospedaje: (
    <>
      <path d="M3 21V4h18v17M1 21h22M8 21v-5h8v5M7 8h2m6 0h2" />
    </>
  ),
  seguro: (
    <>
      <path d="M12 2 4 5v7c0 5 4 8 8 10 4-2 8-5 8-10V5l-8-3Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  entradas: (
    <>
      <path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4V5Z" />
      <path d="M12 5v14" />
    </>
  ),
  actividades: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  fotografias: (
    <>
      <rect x="2" y="5" width="20" height="15" rx="2" />
      <circle cx="12" cy="12" r="3" />
      <path d="M7 5 8 3h8l1 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2 3.5 5v6.1c0 5.2 3.4 9.2 8.5 10.9 5.1-1.7 8.5-5.7 8.5-10.9V5L12 2Z" />
      <path d="m8.5 12 2.3 2.3 4.8-4.8" />
    </>
  ),
  heart: <path d="M20 9c0 5-8 11-8 11S4 14 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1Z" />,
  'badge-dollar': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v12m3-9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9" />
    </>
  ),
}

export default function Icono({ name, className = '' }) {
  const text = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const key = /guia/.test(text)
    ? 'guia'
    : /recorrido|tour|excursion/.test(text)
      ? 'recorrido'
      : /transporte|autobus|traslado|vuelo/.test(text)
        ? 'transporte'
        : /hospedaje|hotel|alojamiento/.test(text)
          ? 'hospedaje'
          : /comida|alimento|desayuno|cena/.test(text)
            ? 'comida'
            : /seguro|proteccion/.test(text)
              ? 'seguro'
              : /entrada|acceso|boleto/.test(text)
                ? 'entradas'
                : /actividad|aventura/.test(text)
                  ? 'actividades'
                  : /fotografia|foto|imagen/.test(text)
                    ? 'fotografias'
                    : name
  return (
    <svg
      className={className}
      width="48"
      height="48"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icons[key] || (
        <path d="m12 2 3.1 6.3 7 1-5.1 5 .9 7-5.9-3.3-5.9 3.3.9-7-5.1-5 7-1L12 2Z" />
      )}
    </svg>
  )
}
