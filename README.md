# Akshay Gupta: Portfolio

Interactive personal portfolio: plain HTML, CSS and JavaScript, no build step.

**Live:** https://akshaay29.github.io

## Keeping it up to date
Almost everything that changes lives in **`js/config.js`**:

| To do this | Edit |
| --- | --- |
| Got a job / stop showing "open to work" | `availability.open = false` |
| New title, education or past role line | `headline`, `previously`, `education` |
| New live project in the quick view and terminal | add an entry to `projects` |
| New skill | `skills` |
| New LeetCode / CodeChef numbers | `competitive` |
| Change the "Now" card | `now` |

The only things edited by hand in `index.html` are the project cards and the experience entries
(copy an existing one). Push to `main` and GitHub Pages redeploys in about a minute.

## Highlights
- Neural-network hero canvas that reacts to the cursor
- Recruiter quick view (30-second summary modal)
- Interactive concept demos: engagement-score gauge, CareerLaunch Match Score, conflict-free exam seating
- In-browser terminal (`help`, `tldr`, `projects`, `sudo hire akshay`…)
- Light/dark theme, responsive layout, respects reduced-motion

## Run locally
Open `index.html` in a browser, or `npx serve .`

## Structure
```
index.html          page markup
css/style.css       theme tokens and styles
js/config.js        content that changes over time (edit this)
js/main.js          interactions
Resume_Akshay.pdf   résumé download
og.png              social share preview image
```
