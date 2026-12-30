# SkillSwap (PS 4)
A peer-to-peer skill exchange for students who can teach one thing and want to learn another.

## Features
- Dark mode (saved in LocalStorage)
- College email login, sign-up and log out
- MVP 1: profiles, teach and learn lists, search and filter, send and cancel requests
- MVP 2: accept or reject, suggested matches, session scheduling, completed exchanges, ratings and reviews

## Technologies
HTML, CSS, vanilla JavaScript, DOM manipulation, LocalStorage. No libraries (Google Fonts only).

## Setup
Unzip and open `login.html` in a modern browser.

## Structure
- `login.html`, `js/login.js`: login and sign-up
- `index.html`: main page
- `css/style.css`: styling and responsive layout
- `js/data.js`: sample users
- `js/app.js`: storage, rendering and events

## Demo flow
1. Log in as aarav.26bcs99001@sst.scaler.com (password 1234) and send Meera a request.
2. Log out, log in as meera.26bcs99002@sst.scaler.com (password 1234) and accept it.
3. Schedule a session, then mark it completed.
4. Post a review and check the completed count.

## Known limitations
- The email format is checked, but the address is not verified.
- Demo login only: passwords are stored as plain text in the browser, so it is not secure.
- Data stays in one browser.
- A session can be marked completed early, to make demos possible.
- Skill names must be typed the same way to match (for example, "Figma").
