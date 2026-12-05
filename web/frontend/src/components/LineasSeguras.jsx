import { useCallback, useState } from 'react'
import lineasSeguras from '../data/lineasSeguras'
import Modal from './Modal'

export default function LineasSeguras() {
  const [selectedLine, setSelectedLine] = useState(null)
  const closeModal = useCallback(() => setSelectedLine(null), [])
  const titleId = selectedLine ? `linea-segura-${selectedLine.id}-title` : undefined

  return (
    <section className="safe-lines-section" aria-labelledby="safe-lines-title">
      <h3 id="safe-lines-title">Líneas seguras</h3>
      <div className="partner-grid three-grid">
        {lineasSeguras.map((line) => (
          <button
            className={`safe-line-card${selectedLine?.id === line.id ? ' is-open' : ''}`}
            type="button"
            key={line.id}
            aria-haspopup="dialog"
            aria-expanded={selectedLine?.id === line.id}
            onClick={() => setSelectedLine(line)}
          >
            <span className="safe-line-name">{line.nombre}</span>
            <img src={line.imagen} alt="" />
            <span className="safe-line-badge">{line.insignia}</span>
          </button>
        ))}
      </div>
      <Modal isOpen={Boolean(selectedLine)} onClose={closeModal} titleId={titleId}>
        {selectedLine && (
          <div className="safe-line-modal-content">
            <img src={selectedLine.imagen} alt={`Línea ${selectedLine.nombre}`} />
            <h2 id={titleId}>{selectedLine.nombre}</h2>
            <div className="safe-line-badge">{selectedLine.insignia}</div>
            <p>{selectedLine.descripcion}</p>
          </div>
        )}
      </Modal>
    </section>
  )
}
