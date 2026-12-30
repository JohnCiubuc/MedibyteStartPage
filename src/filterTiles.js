// Tiles whose label or keywords contain the query; an empty query keeps them all.
export function filterTiles(tiles, query) {
  const q = query.toLowerCase().trim()
  return tiles.filter((t) => t.label.toLowerCase().includes(q) || t.keywords?.toLowerCase().includes(q))
}
