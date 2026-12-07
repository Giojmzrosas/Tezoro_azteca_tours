import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BuscadorFiltros from './BuscadorFiltros'
import SearchSectionResults from './SearchSectionResults'
import SeccionesBotones from './SeccionesBotones'
import {
  buildApiFilters,
  buildSearchParams,
  getSectionFromLocation,
  getSectionPath,
  normalizeSearchFilters,
} from '../utils/searchState'

export default function SearchExperience() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search],
  )
  const urlState = useMemo(() => {
    return {
      section: getSectionFromLocation(location.pathname, queryParams),
      filters: normalizeSearchFilters(queryParams),
    }
  }, [location.pathname, queryParams])
  const hasCanonicalSection = queryParams.get('seccion') === urlState.section
  const [loading, setLoading] = useState(true)
  const apiFilters = useMemo(
    () => buildApiFilters(urlState.section, urlState.filters),
    [urlState],
  )

  useEffect(() => {
    if (!hasCanonicalSection) {
      navigate(
        {
          pathname: location.pathname,
          search: `?${buildSearchParams(urlState.section, urlState.filters)}`,
        },
        { replace: true },
      )
    }
  }, [hasCanonicalSection, location.pathname, navigate, urlState])

  const navigateToSection = (section, filters) => {
    navigate({
      pathname: getSectionPath(section),
      search: `?${buildSearchParams(section, filters)}`,
    })
  }

  const changeSection = (section) => {
    navigateToSection(section, urlState.filters)
  }

  const submit = (filters) => {
    navigateToSection(urlState.section, filters)
  }

  const handleLoadingChange = useCallback((nextLoading) => {
    setLoading(nextLoading)
  }, [])

  return (
    <>
      <div className="search-controls">
        <SeccionesBotones
          activeSection={urlState.section}
          onSectionChange={changeSection}
        />
        <BuscadorFiltros
          key={`${urlState.section}:${JSON.stringify(urlState.filters)}`}
          initialValues={urlState.filters}
          section={urlState.section}
          loading={loading}
          onBuscar={submit}
        />
      </div>
      {hasCanonicalSection && (
        <SearchSectionResults
          key={`${urlState.section}:${JSON.stringify(apiFilters)}`}
          activeSection={urlState.section}
          filters={apiFilters}
          onLoadingChange={handleLoadingChange}
        />
      )}
    </>
  )
}
