# Calendar

**Live: [terry-resume.github.io/Calendar-Scheduler](https://terry-resume.github.io/Calendar-Scheduler/)**

A team calendar that finds meeting times. People mark when they are free, and the booking form suggests the hours that suit the most guests.

Built with React and Vite. All people, games and numbers are fictional.

## What it shares

- Due dates come from Projects
- The guest list is the People roster, including new hires
- A booked meeting appears in Assistant
- Choose anyone under “Viewing as” to see the week from their side

The meeting-time logic is in `src/best-times.js` and has its own tests. Someone counts as free only if they are free for the whole meeting.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The other apps: [Projects](https://terry-resume.github.io/PM-Tool/), [Documents](https://terry-resume.github.io/Document-Repo/), [People](https://terry-resume.github.io/HR-Tool/), [Assistant](https://terry-resume.github.io/Executive-Assistant/), [Job search](https://terry-resume.github.io/Job-Agent/), [Video](https://terry-resume.github.io/Video-Editor/), [Social](https://terry-resume.github.io/Social-Media-Dash/), [Finance](https://terry-resume.github.io/burnrate-finance/), [Analytics](https://terry-resume.github.io/prism-analytics/), [AI quality](https://terry-resume.github.io/PRD/), [Legal](https://terry-resume.github.io/Legal-Agent/).

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
