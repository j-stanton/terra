const EARTH_RADIUS_KM = 6371
// Half the Earth's circumference: the farthest two points can be apart.
const MAX_DISTANCE_KM = Math.PI * EARTH_RADIUS_KM
const ARROWS = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️']

const rad = (deg) => (deg * Math.PI) / 180

export function distanceKm([lat1, lon1], [lat2, lon2]) {
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

/**
 * Compass bearing from one point to another, following a straight line on a
 * flat map (rhumb line) because that matches the direction players see.
 */
export function bearing([lat1, lon1], [lat2, lon2]) {
  const stretch = (lat) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2))
  let dLon = rad(lon2 - lon1)
  if (Math.abs(dLon) > Math.PI) dLon -= Math.sign(dLon) * 2 * Math.PI
  const degrees = (Math.atan2(dLon, stretch(lat2) - stretch(lat1)) * 180) / Math.PI
  return (degrees + 360) % 360
}

export const arrow = (degrees) => ARROWS[Math.round(degrees / 45) % 8]

/** 100 for the right answer, falling to 0 at the other side of the world. */
export const proximity = (km) => Math.round((1 - Math.min(km, MAX_DISTANCE_KM) / MAX_DISTANCE_KM) * 100)

/** Distance and direction feedback for guessing `guess` when the answer is `target`. */
export function compare(guess, target) {
  const km = Math.round(distanceKm(guess.latlng, target.latlng))
  return {
    code: guess.code,
    name: guess.name,
    km,
    arrow: guess.code === target.code ? '🎯' : arrow(bearing(guess.latlng, target.latlng)),
    percent: guess.code === target.code ? 100 : Math.min(99, proximity(km))
  }
}
