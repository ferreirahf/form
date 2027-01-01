# Form

An offline workout planner and circuit timer by Helder Ferreira. Browse exercises, plan a workout, review muscle coverage and run timed rounds.

## Hosting

GitHub Pages serves the docs folder on the main branch. The app uses relative paths so it can run under /form/. Open the site online first and tap Information to check offline readiness.

## First launch

Form starts with no favourites and no equipment selected. Tap stars to add favourites. Open My Equipment and tap Choose my equipment to pick your gear. Both choices are stored on the device and included in full backups.

## Moving to another address

Workouts, favourites, equipment and history are stored locally. Export a backup from Settings (My workouts before v55) on the old installation before switching. Import the backup in the new installation and verify your workouts before removing the old app. Keep backup files private.

## Development

Edit the source files in docs and the service worker template in worker.js. Increment runningVersion in docs/app.js and update the date in docs/index.html for releases. Run the following from the repository root with Node.js 22.

```sh
node build-offline.cjs
for test in check-*.cjs; do node "$test" || exit 1; done
```

Commit the regenerated files with the source changes.

## Catalogue

Includes data from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) under the Unlicense and custom Form entries.
