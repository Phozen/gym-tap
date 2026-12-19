# Gym Tap

[Open Gym Tap](https://gym-tap-umber.vercel.app) · [Install on iPhone](#install-on-iphone) · [Run locally](#run-locally)

Gym Tap is a mobile-first workout logger for quick entries between sets. Pick an exercise, scroll to the weight and reps, then tap **Save set**. The app dates each set automatically and works offline after initial setup.

<p align="center">
  <img src="docs/workout.png" width="31%" alt="Workout screen with the bench press picker set to 50 kg for 8 reps">
  <img src="docs/history.png" width="31%" alt="History with consecutive sets grouped under each exercise">
  <img src="docs/statistics.png" width="31%" alt="Statistics showing the heaviest bench press set on each training day">
</p>

*Workout, History and Statistics shown with sample data.*

## Logging a workout

- Choose **Push**, **Pull**, **Legs**, **Cardio** or **Core**. Tap the exercise name to search the 92 exercises or filter by muscle group.
- Set the wheels or tap **Last time** to load the final set from the previous training day for that exercise. Weights move in 2.5 kg increments. For barbell bench press, enter the combined weight of the plates, excluding the bar.
- Tap **Save set**. To correct a set, tap its row under **Today** or in **History**.
- On mobile, tap the flower in the bottom corner to open **History** or **Statistics**. Choose an exercise and tap a point on its chart to review that day's sets.

The chart uses one value per training day for each exercise.

| Exercise type | Daily value |
| --- | --- |
| Weighted | Heaviest set in kg |
| Assisted pull-up | Least assistance in kg |
| Reps only | Most reps in a single set |
| Timed | Total minutes across all entries |

## Install on iPhone

1. Open [Gym Tap](https://gym-tap-umber.vercel.app) in Safari. If you already have workouts in Safari, save a backup first.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Launch Gym Tap from its Home Screen icon while connected. Wait for **Ready offline** before relying on it without a connection.

## Your data

Gym Tap stores workouts in localStorage on the current device. There is no account, backend or automatic sync. The installed app and browser may have separate storage.

**Save a backup before clearing site data, removing the app or switching devices.**

- **Backup & restore** → **Save backup** downloads a JSON file. Use **Restore from file** to merge it into another installation. Duplicate entries are skipped.
- **Export log** downloads a readable text copy for your records. Use the JSON backup for restores.

## Run locally

The app uses HTML, CSS and vanilla JavaScript. No package installation, API keys or build step are required.

```sh
git clone https://github.com/Phozen/gym-tap.git
cd gym-tap
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). On Windows, you can use `py -m http.server 8000`.

The HTTP preview supports logging and editing. To test offline mode, serve the files over HTTPS. Gym Tap registers its service worker only on HTTPS.

## Deployment and maintenance

The [live app](https://gym-tap-umber.vercel.app) is hosted on Vercel. To deploy a copy, serve the repository root as a static site over HTTPS with no build command.

- `app.js` handles the exercise catalogue, pickers, storage, history and progress charts.
- `moves.js` draws exercise icons. `petals.js` handles the save animation and page transitions.
- `manifest.webmanifest` defines installation metadata and shortcuts.
- `sw.js` caches the app for offline use. When changing app files, bump the release identifier and add any new runtime assets to the cache list. Test a reload offline before publishing.
