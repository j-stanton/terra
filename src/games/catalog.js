/** Every game, in the order the home page lists them. `id` is the URL slug. */
export const GAMES = [
  {
    id: 'daily',
    group: 'daily',
    icon: '📅',
    name: 'Daily Challenge',
    tagline: 'One mystery outline a day',
    description:
      'Identify a country from its outline in six guesses. Each miss tells you how far away you are and which way to go.'
  },
  {
    id: 'world-map',
    group: 'map',
    icon: '🌍',
    name: 'Name Them All',
    tagline: 'Fill in the map from memory',
    description: 'Type every country you can. Each one lights up as you name it.'
  },
  {
    id: 'find-country',
    group: 'map',
    icon: '📍',
    name: 'Find on Map',
    tagline: 'Click the named country',
    description: 'Ten countries, three attempts each. The fewer attempts you need, the more you score.'
  },
  {
    id: 'country-guesser',
    group: 'map',
    icon: '🔦',
    name: 'Mystery Country',
    tagline: 'Name the highlighted country',
    description: 'A country lights up on the map. You have five guesses to name it.'
  },
  {
    id: 'border-hop',
    group: 'map',
    icon: '🥾',
    name: 'Border Hop',
    tagline: 'Travel overland, one neighbour at a time',
    description:
      'Get from one country to another by naming a chain of land neighbours. Try to use as few crossings as possible.'
  },
  {
    id: 'flags',
    group: 'quiz',
    icon: '🚩',
    name: 'Flags',
    tagline: 'Match the flag to the country',
    description: 'Ten flags. Pick from four answers, or type them for double the points.'
  },
  {
    id: 'capitals',
    group: 'quiz',
    icon: '🏛️',
    name: 'Capitals',
    tagline: 'Do you know the capital?',
    description: 'Ten capitals. Pick from four answers, or type them for double the points.'
  },
  {
    id: 'languages',
    group: 'quiz',
    icon: '💬',
    name: 'Languages',
    tagline: 'Who speaks what?',
    description: 'Ten countries. Identify an official language of each.'
  },
  {
    id: 'size-showdown',
    group: 'quiz',
    icon: '⚖️',
    name: 'Size Showdown',
    tagline: 'Which country is bigger?',
    description: 'Pick the larger country by area. One mistake ends the run.'
  }
]

export const gameById = Object.fromEntries(GAMES.map((g) => [g.id, g]))
