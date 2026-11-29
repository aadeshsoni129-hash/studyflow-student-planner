# StudyFlow: tomorrow's presentation guide

## What to say in one sentence

“StudyFlow is a student study planner built using HTML, CSS and JavaScript. It helps students manage tasks, track progress and study with a focus timer.”

## Suggested split for two students

Member 1 explains the idea, HTML and CSS. Member 2 demonstrates the website and explains JavaScript. Use this as a rehearsal plan; describe your own contributions honestly.

## Member 1 — introduction, about 60 seconds

“Good morning everyone. Our project is StudyFlow, a student study planner. Students often have assignments and revision tasks for several subjects. Our aim is to put those tasks in one simple place.

We have used HTML to create the page structure: the navigation, task list, input form, timer and progress section. CSS controls the colors, spacing and layout. We used Flexbox and Grid, and media queries to make the website responsive. The same page works on a laptop and a mobile screen.

We used only HTML, CSS and JavaScript. There is no framework and no backend.”

## Member 2 — demonstration, about 90 seconds

“On the first visit, the planner shows sample tasks. I can add a task by entering its name, subject, due date and priority. JavaScript reads the form values and stores the task as an object in an array.

When I complete a task, the checkbox event updates its status. The total progress and subject progress change automatically. I can search tasks or filter them by status and subject. I can also delete a task and undo that action.

We use localStorage to keep the tasks in the same browser after a refresh. JSON.stringify converts our data into a string while saving, and JSON.parse converts it back while loading.

The focus timer can start, pause, resume and reset. The user can choose a 15-, 25- or 45-minute focus session, or a 5-minute break. The completed focus minutes are counted after a full focus session.

In the future, we could add a backend for login and synchronization between devices. Thank you.”

## Click-by-click demo

1. Show the overview, sample tasks and progress.
2. Click **Add task**. Enter **Prepare frontend presentation**, choose Frontend and today's date, select High priority, and submit.
3. Mark the task complete. Point to the updated progress.
4. Click **Done**, then **To do**, then return to **All tasks**.
5. Search for `presentation`, then clear the search field.
6. Select DSA in the subject filter, then switch back to All subjects.
7. Delete a task and click **Undo**.
8. Refresh the page to demonstrate localStorage persistence.
9. Start the timer, wait a few seconds, pause, resume and reset. You do not need to wait for a full session during the presentation.
10. Resize the browser or use the browser's device preview to show responsiveness.
11. Show the GitHub repository and the three main code files.

## Important logic in simple Hinglish

- **HTML:** Page ka structure banata hai — headings, buttons, form aur sections.
- **CSS:** Design banati hai — colors, size, spacing, layout aur responsive view.
- **JavaScript:** User ke action par kaam karti hai — task add karna, checkbox update, search aur timer.
- **DOM:** Browser HTML ko objects ki tree ke form mein represent karta hai. JavaScript isi tree ko access aur update karti hai.
- **Event listener:** Click, typing ya form submit hone par ek function chalata hai.
- **Array of objects:** Saare tasks array mein hain. Har task object mein title, subject, due date, priority aur done status hai.
- **renderAll():** Current data ke according task list, stats aur subject progress ko dobara display karta hai.
- **localStorage:** Browser mein data save karta hai. Refresh ke baad bhi data milta hai, lekin doosre device par apne aap nahi jata.
- **JSON.stringify / JSON.parse:** Object ko string aur string ko object mein convert karte hain.
- **preventDefault():** Form submit par browser ko page reload karne se rokta hai.
- **filter():** Condition match karne wale tasks ki nayi array banata hai.
- **textContent:** User ka text safely display karta hai; HTML ke form mein execute nahi karta.
- **setInterval():** Timer display ko har second refresh karta hai. Actual time `Date.now()` aur deadline ke difference se nikalta hai.
- **Media query:** Screen width ke according CSS rules change karti hai.

## Likely viva questions

| Question | Short answer |
| --- | --- |
| Why did you choose this topic? | Students need a simple way to organize tasks and focus on studying. |
| Is this frontend or full stack? | Frontend only; there is no server or database. |
| What is semantic HTML? | Tags that describe their purpose, such as main, nav, section, header and footer. |
| Why use an external stylesheet? | To keep styling separate from page structure and make it easier to maintain. |
| What is Flexbox? | A CSS layout system mainly used to arrange items along one axis. |
| What is CSS Grid? | A layout system for arranging items in rows and columns. |
| How is the website responsive? | Media queries change the grid and navigation at smaller screen widths. |
| What does querySelector do? | It selects the first element matching a CSS selector. |
| What does defer do? | It runs the external script after HTML parsing is complete. |
| How do you calculate progress? | Completed tasks divided by total tasks, multiplied by 100. With zero tasks, progress is 0. |
| How does the checkbox work? | Its change listener updates the task's done value, saves the data and refreshes the display. |
| Why does saved data survive refresh? | It is stored in localStorage rather than only in a JavaScript variable. |
| Does localStorage store objects directly? | No. We convert objects into JSON strings before storing them. |
| Can everyone see the same tasks? | No. Data is local to this browser and origin. |
| What happens if browser storage is blocked? | A warning is shown and the app works in memory for the current visit. |
| Why not just subtract one every second? | Browsers can delay interval callbacks in background tabs. Comparing a deadline with the current time is more reliable. |
| Is the timer a notification service? | No. It updates while the page runs and checks completion when reopened. |
| What is Git? | A version control system that records changes to source code. |
| What is GitHub? | A service for hosting Git repositories and collaborating on code. |
| What is a commit? | A recorded snapshot of changes with a message. |
| What does push do? | It sends local commits to a remote repository. |
| What can you add next? | Task editing, custom subjects, export, or a backend for account synchronization. |

## Before class

Keep an extracted offline copy of the project on the presentation laptop. Open `index.html` and try adding one task. Use the same browser throughout your demo. Keep your GitHub repository link ready. Rehearse the click sequence once and make sure both members can explain their assigned code.
