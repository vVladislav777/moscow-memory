import type { Coordinates } from './data/atlas'

const mercator = (latitude: number) => Math.asinh(Math.tan(latitude * Math.PI / 180)) * 180 / Math.PI

// The local map images use these bounds in Web Mercator (Protomaps / OSM, 2026-12-03).
export const atlasGeography = {
  city: {
    origin: [37.459, 55.835], units: 2440,
    extent: { x: -90, y: -180, width: 1040, height: 940 },
    center: { x: 426, y: 329 }, maxZoom: 5,
  },
  region: {
    origin: [30, 57.51], units: 74,
    extent: { x: -155, y: -130, width: 1170, height: 915 },
    center: { x: 407, y: 380 }, maxZoom: 6,
  },
}

export type AtlasMode = keyof typeof atlasGeography

function projection(mode: AtlasMode) {
  const { origin: [west, north], units } = atlasGeography[mode]
  const top = mercator(north)
  return ([lon, lat]: Coordinates): Coordinates => [(lon - west) * units, (top - mercator(lat)) * units]
}

export const capital = projection('city')
export const regional = projection('region')
