# GenoQuiz

A geography game built with **Vue 3**, **Vite**, **Pinia** and **Bootstrap 5**. It runs entirely in the browser: country data, flags and the map are bundled with the app, so there is no backend or third-party API.

**Play it at https://j-stanton.github.io/terra/**

## Games

| Game | How it works |
| --- | --- |
| 📅 Daily Challenge | One country outline a day, six guesses, distance and direction hints, streaks and a shareable result |
| 🌍 Name Them All | Type every country you can while the map fills in |
| 📍 Find on Map | Click the named country, three attempts each |
| 🔦 Mystery Country | Name the highlighted country in five guesses |
| 🥾 Border Hop | Travel between two countries through land neighbours |
| 🚩 Flags | Multiple choice or typed |
| 🏛️ Capitals | Multiple choice or typed |
| 💬 Languages | Official languages, multiple choice or typed |
| ⚖️ Size Showdown | Which of two countries is larger? |

Most games can be limited to one region, and the quizzes can replay only the countries you have missed. The **Atlas** page is for studying, and **Stats** shows records and progress. Progress is saved in the browser's local storage.

"Countries" means the 193 UN members plus Vatican City, Palestine, Taiwan and Kosovo.

## Development

Requires Node.js 18 or newer.

```bash
npm install
npm run dev      # http://localhost:3000/terra/
npm test         # game logic
npm run build    # output in dist/
npm run preview
```

## Project layout

```
src/
  games/         one component per game, plus catalog.js (names and descriptions)
  components/    map, inputs, flags and shared game screens
  views/         home, game, atlas and stats pages
  lib/           pure game logic (answer matching, distance, routes, daily puzzle)
  data/          countries.json (generated) and its helpers
  stores/        saved scores and progress
scripts/         builds countries.json from world-countries and the SVG map
test/            tests for src/lib and the data
```

After upgrading `world-countries` or changing `src/assets/world.svg`, run `npm run data`.

## Deployment

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`). The app is served from `/terra/`; change `base` in `vite.config.js` to host it elsewhere. The build copies `index.html` to `404.html` so that links to inner pages work on GitHub Pages.

## Credits

- Country data: [world-countries](https://github.com/mledoze/countries), licensed under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). `src/data/countries.json` is derived from it and carries the same licence.
- Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT).
- Map: created for the [MapSVG](http://mapsvg.com) plugin.

## License

MIT, except the country data noted above.
