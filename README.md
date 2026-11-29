# StudyFlow — Student Study Planner

A responsive frontend website that helps students organize study tasks, track subject progress, and use a focus timer. Built with **HTML, CSS, and vanilla JavaScript**. No frameworks, backend, API keys, or packages are required to run it.

**[Open the live website](https://aadeshsoni129-hash.github.io/studyflow-student-planner/)** · **[Presentation and viva guide](PRESENTATION.md)**

## Run the website

1. Download this repository as a ZIP and extract it.
2. Open `index.html` in Chrome, Edge, or Firefox.
3. Start planning. CSS, icons, and JavaScript are included locally, so the website works offline.

For development, VS Code's Live Server can serve the same folder. Browser storage is tied to the browser and origin: use the same browser and URL during your demonstration.

## Features

- Add tasks with a subject, due date, and priority.
- Mark tasks complete, delete tasks, and undo deletion.
- Search tasks and filter by status or subject.
- View overall completion and progress for each subject.
- Use a 15-, 25-, or 45-minute focus timer and a 5-minute break timer.
- Pause, resume, and reset the timer. Running timers use a saved deadline and can resume after reloading.
- Save tasks, completed sessions, and focus minutes with `localStorage`.
- Use the responsive layout on a desktop, tablet, or phone.

The first visit contains four clearly labeled sample tasks. Focus minutes count only fully completed focus sessions; paused or reset sessions do not add minutes. This is a local frontend app. There are no user accounts, cloud synchronization, or background notifications when the browser is closed. If a timer finishes while the page is closed, completion is recorded on the next visit to the same browser origin.

## Main files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page structure, forms, dialogs, and SVG icons |
| `styles.css` | Colors, layout, responsive media queries, and component styles |
| `script.js` | State, DOM rendering, events, validation, localStorage, and timer |
| `PRESENTATION.md` | Two-person speaking plan, demo sequence, and viva answers |

## Suggested two-person split

| Member | Prepare and explain |
| --- | --- |
| Member 1 | HTML structure, forms, CSS Grid/Flexbox, responsive layout |
| Member 2 | JavaScript functions, DOM, task filters, localStorage, timer |

This is a suggested presentation split, not a statement of individual authorship. Replace member labels with your actual team members' names when preparing your submission.

## JavaScript flow

1. `loadState()` reads and validates the saved data, or loads sample tasks.
2. An event listener responds to a click, form submission, or input.
3. The listener updates the `state` object.
4. `saveState()` stores JSON in the browser.
5. The render functions update the visible page.

Task titles use `textContent`, so typed HTML is displayed as plain text. The timer compares a saved deadline with `Date.now()` instead of relying on counting interval callbacks.

## GitHub Pages

The main website files are at the repository root. To host them with GitHub Pages, select the `main` branch and the root folder in the repository's Pages settings. The application uses relative asset paths, so it works under a repository URL as well as a custom domain.

## Limitations and possible improvements

- Data remains in one browser; clearing site data removes the saved plan.
- There is no login or database. These can be added as a later backend project.
- Keep one active tab for consistent timer and task updates; this version does not synchronize simultaneous tabs.
- Future improvements could include editable tasks, custom subjects, and data export.
