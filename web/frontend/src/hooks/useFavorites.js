import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { isAbortError } from '../services/api'
import { addFavorite, getFavorites, removeFavorite } from '../services/favoritos'
import { getSession } from '../services/session'

function getViajeId(item) {
  return item?.viajeId ?? item?.viaje_id ?? item?.id ?? null
}

export default function useFavorites() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(Boolean(getSession().token))
  const [error, setError] = useState('')
  const [busyIds, setBusyIds] = useState(() => new Set())
  const pendingIds = useRef(new Set())
  const location = useLocation()
  const navigate = useNavigate()

  const load = useCallback(async (signal) => {
    if (!getSession().token) {
      setItems([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      setItems(await getFavorites({ signal }))
    } catch (loadError) {
      if (!isAbortError(loadError)) {
        setError(loadError.message)
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const favoriteIds = useMemo(() => new Set(items.map((item) => item.viajeId)), [items])

  const toggle = async (item) => {
    const viajeId = getViajeId(item)
    if (viajeId == null) {
      return
    }
    if (!getSession().token) {
      const from = `${location.pathname}${location.search}${location.hash}`
      navigate('/login', { state: { from } })
      return
    }
    if (pendingIds.current.has(viajeId)) {
      return
    }

    const active = favoriteIds.has(viajeId)
    const favoriteItem = items.find((entry) => entry.viajeId === viajeId)
    pendingIds.current.add(viajeId)
    setBusyIds((current) => new Set(current).add(viajeId))
    setError('')
    setItems((current) =>
      active
        ? current.filter((entry) => entry.viajeId !== viajeId)
        : [...current, { ...item, id: viajeId, viajeId }],
    )

    try {
      if (active) {
        await removeFavorite(viajeId)
      } else {
        await addFavorite(viajeId)
      }
    } catch (toggleError) {
      setItems((current) => {
        if (!active) {
          return current.filter((entry) => entry.viajeId !== viajeId)
        }
        if (current.some((entry) => entry.viajeId === viajeId)) {
          return current
        }
        return [...current, favoriteItem]
      })
      setError(toggleError.message)
    } finally {
      pendingIds.current.delete(viajeId)
      setBusyIds((current) => {
        const next = new Set(current)
        next.delete(viajeId)
        return next
      })
    }
  }

  return {
    items,
    loading,
    error,
    retry: load,
    clearError: () => setError(''),
    isFavorite: (item) => favoriteIds.has(getViajeId(item)),
    isBusy: (item) => busyIds.has(getViajeId(item)),
    toggle,
  }
}
