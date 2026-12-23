import { locations } from '../content/locations'
import { opponents } from '../content/opponents'
import { levelAtDepth, tuning } from './rules'

export interface Site {
  location: string
  depth: number
  level: number
}

export function travelDistance(from: string, to: string) {
  const distances = new Map([[from, 0]])
  for (const [place, distance] of distances) {
    if (place === to) return distance
    for (const route of locations[place].routes) {
      if (!distances.has(route)) distances.set(route, distance + 1)
    }
  }
  return Infinity
}

// Every depth of every location outside the cities.
export function wildSites(): Site[] {
  return Object.entries(locations).flatMap(([location, { settlement, level = tuning.entryDepth, maxDepth }]) =>
    settlement ? [] : Array.from({ length: maxDepth }, (_, index) => {
      const depth = tuning.entryDepth + index
      return { location, depth, level: levelAtDepth(level, depth) }
    }))
}

export function mobsAt(location: string) {
  return [...new Set(locations[location].mobList.flat())]
}

// The shallowest depth of each location where the mob reaches the given level.
export function huntingGrounds(opponent: string, level: number) {
  return wildSites().filter(site => mobsAt(site.location).includes(opponent)
    && site.depth === Math.max(tuning.entryDepth, tuning.entryDepth + level - opponents[opponent].level))
}

export function otherCities(city: string) {
  return Object.keys(locations).filter(id => id !== city && locations[id].settlement)
}
