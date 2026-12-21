# Calendar

**Live: [terry-resume.github.io/Calendar-Scheduler](https://terry-resume.github.io/Calendar-Scheduler/)**

A team calendar that finds meeting times. People mark when they are free, and the booking form suggests the hours that suit the most guests, then prefers times inside everyone’s working day across time zones.

Built with React and Vite. All people, games and numbers are fictional.

## The problem

Booking a meeting across a remote team means checking calendars one by one, then discovering the only free hour is 7pm for someone in Europe.

## Who it's for

Anyone at the studio booking a meeting with more than two people, most often leads and the founder.

## Key product decisions

- **Free means free for the whole meeting.** Someone free for 45 of 60 minutes does not count.
- **Time zones break ties.** Among times when the same number of people are free, the one inside everyone's 8am to 6pm ranks first, and each suggestion names who it would pull outside their working day.
- **Studio time is the reference.** Times are shown in Pacific, the studio's home zone, with each guest's local time beside them.

## What I left out

- Daylight saving time. Offsets use standard time, and the booking form says so.
- Syncing with Google or Outlook calendars, which needs a server and sign-in.

## How I'd measure it

- Share of meetings booked on a suggested time.
- Meetings booked outside a guest's working day, per month.
- Time from opening the form to a booked meeting.

## What it shares

- Due dates come from Projects
- The guest list is the People roster, including new hires
- A booked meeting appears in Assistant
- Choose anyone under “Viewing as” to see the week from their side

The meeting-time logic is in `src/best-times.js` and has its own tests. Someone counts as free only if they are free for the whole meeting.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The twelve apps, with the repository each one lives in:

| App | Repository | What it does |
| --- | --- | --- |
| [Projects](https://terry-resume.github.io/PM-Tool/) | `PM-Tool` | Roadmap, Gantt, sprints, burndown and project health |
| **Calendar** (this app) | `Calendar-Scheduler` | Meetings, availability and time-zone-aware booking |
| [Documents](https://terry-resume.github.io/Document-Repo/) | `Document-Repo` | Design docs, policies and templates with a naming rule |
| [People](https://terry-resume.github.io/HR-Tool/) | `HR-Tool` | Roster, hiring, onboarding, agreements and compliance |
| [Assistant](https://terry-resume.github.io/Executive-Assistant/) | `Executive-Assistant` | Action items, and follow-ups pulled from meeting notes |
| [Job search](https://terry-resume.github.io/Job-Agent/) | `Job-Agent` | The candidate side of hiring: openings scored against a profile |
| [Video](https://terry-resume.github.io/Video-Editor/) | `Video-Editor` | Edit plans, clips and captions from a transcript |
| [Social](https://terry-resume.github.io/Social-Media-Dash/) | `Social-Media-Dash` | Content pipeline, schedule and reach |
| [Finance](https://terry-resume.github.io/burnrate-finance/) | `burnrate-finance` | Burn, runway, budget against actual, and what-if runway |
| [Analytics](https://terry-resume.github.io/prism-analytics/) | `prism-analytics` | Self-serve charts and reports |
| [AI quality](https://terry-resume.github.io/PRD/) | `PRD` | Tests and a ship gate for AI features |
| [Legal](https://terry-resume.github.io/Legal-Agent/) | `Legal-Agent` | A wording checklist for studio agreements |

Open any app and choose **How these apps connect** in the top bar for a three-step tour.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
