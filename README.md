# Gym Tap

[Open Gym Tap](https://gym-tap-umber.vercel.app) · [Install on iPhone](#install-on-iphone) · [Run locally](#run-locally)

Gym Tap is a mobile-first workout logger for quick entries between sets. Pick an exercise, scroll to the weight and reps, then tap **Save set**. The app dates each set automatically and works offline after initial setup.

## Logging a workout

- In **Today**, switch between **Push** and **Pull** or use **More** for Legs, Cardio and Core. Each workout remembers its last exercise. Tap the exercise name to browse that workout by muscle or equipment. Switching exercises preserves your unsaved picker values for each lift during the session.
- A small line under each exercise in the picker lists its primary muscle followed by assisting muscles. After selection, the logger focuses on your previous sets and the input wheels.
- Tap a previous set to reuse it, or scroll the pickers. Tap a wheel label for a native selector that also works with a keyboard. Weights move in 2.5 kg steps. For the chosen weight, the comparison uses the most reps in a single set on the last day you used it. For barbell bench press, enter the total weight of the plates, excluding the bar.
- Tap **Save set** below the pickers. Tap any set under the selected exercise to edit it or use **Undo last set**. The save button shows which set comes next.
- On mobile, tap the flower to open **History** or **Progress**. History only shows workout dates that match your muscle and exercise filters. Tap a set to edit or delete it.
- In **Progress**, compare the latest two sessions for each lift, inspect direct and assisting sets by muscle, or track reps at a fixed weight. Volume includes all logged sets, including warm-ups.

Use **Back** in the top left to return to the previous exercise, filters or page. Back leaves saved sets intact. Use **Undo last set** to remove a set.

The default chart uses one value per training day for each exercise.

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
- In **History**, expand a date and choose **Export day** to download its visible sets. Select **Push** or **Pull** to limit the days and sets to that workout type. **Export Push** and **Export Pull** include all matching dates. If you narrow the list by muscle or exercise, **Export filtered** includes just those results.
- **Export log** (labelled **Export full log** in History) downloads a readable text copy for your records. Use the JSON backup for restores.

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

- `app.js` handles pickers, storage, backup and editing. `insights.js` builds History and Progress.
- `exercises.js`, `anatomy.js` and `stations.js` define the catalogue and muscle assignments.
- `moves.js` draws exercise icons. `petals.js` handles the save animation and page transitions.
- `manifest.webmanifest` defines installation metadata and shortcuts.
- `sw.js` caches the app for offline use. When changing app files, bump the release identifier and add any new runtime assets to the cache list. Test a reload offline before publishing.
