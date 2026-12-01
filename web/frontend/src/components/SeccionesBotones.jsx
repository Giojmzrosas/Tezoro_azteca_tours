import { SEARCH_SECTIONS } from '../utils/searchState'

export default function SeccionesBotones({ activeSection, onSectionChange }) {
  return (
    <div className="search-sections" aria-label="Secciones de búsqueda">
      {SEARCH_SECTIONS.map((section) => (
        <button
          type="button"
          className={activeSection === section.id ? 'active' : ''}
          aria-pressed={activeSection === section.id}
          key={section.id}
          onClick={() => onSectionChange(section.id)}
        >
          <span aria-hidden="true">{section.icon}</span>
          {section.label}
        </button>
      ))}
    </div>
  )
}
