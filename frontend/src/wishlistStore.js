import { useEffect, useState } from 'react'

const key = 'atelier-customer-wishlist'
const legacyDestinationKey = 'atelier-saved-destinations'
const empty = () => ({ destinations: [], tours: [] })

export function getWishlist() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key) || 'null')
    const legacyDestinations = JSON.parse(window.localStorage.getItem(legacyDestinationKey) || '[]')
    return {
      destinations: [...new Set([...(Array.isArray(saved?.destinations) ? saved.destinations : []), ...(Array.isArray(legacyDestinations) ? legacyDestinations : [])])],
      tours: [...new Set(Array.isArray(saved?.tours) ? saved.tours : [])],
    }
  } catch { return empty() }
}

export function toggleWishlistItem(type, slug) {
  if (!['destinations', 'tours'].includes(type) || !slug) return getWishlist()
  const current = getWishlist()
  const next = { ...current, [type]: current[type].includes(slug) ? current[type].filter(item => item !== slug) : [...current[type], slug] }
  window.localStorage.setItem(key, JSON.stringify(next))
  window.localStorage.setItem(legacyDestinationKey, JSON.stringify(next.destinations))
  window.dispatchEvent(new Event('atelier-wishlist-change'))
  return next
}

export function useWishlist() {
  const [wishlist, setWishlist] = useState(getWishlist)
  useEffect(() => {
    const refresh = () => setWishlist(getWishlist())
    window.addEventListener('atelier-wishlist-change', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('atelier-wishlist-change', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return wishlist
}
