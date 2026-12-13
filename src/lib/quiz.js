import { sample, shuffle } from './random.js'

/**
 * How each multiple-choice quiz turns a country into a question.
 * `label` is what a choice button shows; `accepted` are the typed answers.
 */
export const QUIZ_KINDS = {
  flags: {
    prompt: () => 'Which country does this flag belong to?',
    label: (c) => c.name,
    accepted: (c) => [c.name, ...c.aliases],
    answer: (c) => c.name,
    placeholder: 'Type the country…'
  },
  capitals: {
    prompt: (c) => `What is the capital of ${c.name}?`,
    label: (c) => c.capitals[0],
    accepted: (c) => [...c.capitals, ...c.capitalAliases],
    answer: (c) => c.capitals.join(' / '),
    placeholder: 'Type the capital…'
  },
  languages: {
    prompt: (c) => `Which of these is an official language of ${c.name}?`,
    typedPrompt: (c) => `Name an official language of ${c.name}`,
    accepted: (c) => c.languages.flatMap((l) => [l, ...(LANGUAGE_ALIASES[l] ?? [])]),
    answer: (c) => c.languages.join(', '),
    placeholder: 'Type a language…'
  }
}

const LANGUAGE_ALIASES = {
  Chinese: ['Mandarin'],
  Persian: ['Farsi'],
  Dari: ['Persian', 'Farsi'],
  Filipino: ['Tagalog'],
  Maldivian: ['Dhivehi'],
  Sinhala: ['Sinhalese'],
  Chewa: ['Nyanja', 'Chichewa'],
  Gilbertese: ['Kiribati'],
  Swazi: ['Siswati'],
  Sotho: ['Sesotho'],
  Tswana: ['Setswana'],
  Khmer: ['Cambodian']
}

// Wrong answers come from the same region first, so they are not trivially wrong.
function nearbyFirst(country, countries, random) {
  const others = countries.filter((c) => c.code !== country.code)
  return [
    ...shuffle(others.filter((c) => c.subregion === country.subregion), random),
    ...shuffle(others.filter((c) => c.subregion !== country.subregion), random)
  ]
}

export function makeChoices(kind, country, countries, random = Math.random) {
  if (kind === 'languages') {
    const correct = sample(country.languages, 1, random)[0]
    const wrong = []
    for (const other of nearbyFirst(country, countries, random)) {
      const language = sample(other.languages, 1, random)[0]
      if (language && !country.languages.includes(language) && !wrong.includes(language)) {
        wrong.push(language)
      }
      if (wrong.length === 3) break
    }
    return shuffle([correct, ...wrong], random).map((label) => ({
      label,
      correct: label === correct
    }))
  }

  const { label } = QUIZ_KINDS[kind]
  const correct = label(country)
  const wrong = []
  for (const other of nearbyFirst(country, countries, random)) {
    const value = label(other)
    if (value && value !== correct && !wrong.includes(value)) wrong.push(value)
    if (wrong.length === 3) break
  }
  return shuffle([correct, ...wrong], random).map((value) => ({
    label: value,
    correct: value === correct
  }))
}
