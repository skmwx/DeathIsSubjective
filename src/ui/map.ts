import { locations } from '../content/locations'
import type { GameState } from '../game/types'
import { escapeText, icon, pageTitle } from './common'

export function mapView(state: GameState) {
  const explored = new Set(state.exploredLocations)
  const places = Object.entries(locations).filter(([id]) => explored.has(id))
  const rows = Math.max(...places.map(([, place]) => place.mapPosition[1])) + 1
  const nodes: string[] = []
  const routes: string[] = []

  for (const [id, place] of places) {
    const [column, row] = place.mapPosition
    const current = id === state.location
    const destinations = place.routes.filter(destination => explored.has(destination))
    for (const destination of destinations) {
      const neighbor = locations[destination]
      if (id > destination && neighbor.routes.includes(id)) continue
      const [nextColumn, nextRow] = neighbor.mapPosition
      routes.push(`<line x1="${column + 1}" y1="${row + 0.5}" x2="${nextColumn + 1}" y2="${nextRow + 0.5}" vector-effect="non-scaling-stroke"/>`)
    }

    const connections = destinations.map(destination => locations[destination].name).join(', ')
    nodes.push(`<li class="map-location" style="grid-area:${row + 1} / ${column + 1} / span 1 / span 2"${current ? ' aria-current="location"' : ''}>
      <strong>${escapeText(place.name)}</strong>
      ${current ? `<span class="map-current">${icon('pin')}You are here</span>` : ''}
      ${connections ? `<span class="sr-only">Routes to ${escapeText(connections)}.</span>` : ''}
    </li>`)
  }

  return `<section class="subpage panel">
    ${pageTitle('World Map', 'Explored locations and the routes between them.', 'map')}
    <div class="map-board">
      <svg class="map-routes" viewBox="0 0 4 ${rows}" preserveAspectRatio="none" aria-hidden="true">${routes.join('')}</svg>
      <ul class="map-locations" role="list" aria-label="Explored locations">${nodes.join('')}</ul>
    </div>
  </section>`
}
