const assets = import.meta.glob('../assets/*', {
  eager: true,
  query: '?url',
  import: 'default',
})

const fallback = assets['../assets/hero.jpg']
const missingImages = new Set()
const aliases = {
  'puerto-vallarta.jpg': 'vallarta.jpg',
  'ixtapa-zihuatanejo.jpg': 'ixtapa.jpg',
  'ciudad-de-mexico.jpg': 'teotihuacan.jpg',
}

export function resolveImage(fileName) {
  if (!fileName) return fallback

  const cleanName = String(fileName).split('/').pop()
  const resolvedName = aliases[cleanName] || cleanName
  const path = `../assets/${resolvedName}`

  if (assets[path]) return assets[path]

  missingImages.add(cleanName)
  return fallback
}

export function getMissingImages() {
  return [...missingImages]
}
