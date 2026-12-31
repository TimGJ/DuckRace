# Duck Race timer

Duck Race is a browser game with three stages: participant setup, the race, and the leaderboard. The [live game](https://snowy.uk/duck-race/) is served from the [DuckRace repository](https://github.com/TimGJ/DuckRace).

## Participant setup

- Select a named profile to load its roster. **Create** and **Modify** open a browser dialog where you can enter a profile name and type or paste 1–20 participant names, one per line. **Delete** removes the selected profile after confirmation.
- Edit or remove individual names in the setup list with the pencil and cross buttons. These changes apply to the current race roster. Use **Modify** to change a saved profile.
- The browser saves profiles, the selected profile, and the current roster in local storage. Existing profiles from the previous storage format still load.
- Choose a theme and a duration from 5 to 300 seconds. The default is **20 seconds**. Select **Line Up** to prepare the race.

## The race

- The track shows one lane per competitor. Lane order is randomized when the lineup opens. Each competitor gets a unique avatar from the chosen theme: **Celebrity Ducks** or **Celebrity Santas**, with 100 circular celebrity avatars per theme.
- Competitors wait at the start line with their names visible. **Shuffle** reassigns their lanes while keeping each competitor's avatar. The button is disabled for a single competitor.
- **Start Race** runs a 3-2-1-GO countdown, then starts the race from the displayed lineup. The chosen duration controls the pace. **Stop Race** ends the race manually.
- Each competitor's speed follows hidden form phases (sprints, cruises, and stalls), with gentle rubber-banding that keeps the pack close, so the lead changes hands throughout the race. A crown marks the current leader and a commentary banner calls out lead changes, surges, and stalls.
- In the final stretch the pack tightens for a contested finish, and if the top two are neck and neck at the line the race drops into a slow-motion photo finish. Competitors win by crossing the line, normally just before the clock runs out.

## Leaderboard

Finishers are ranked by the order in which they cross the finish line. The other competitors are ranked by distance covered when the race stops or time runs out. Results reveal one entry at a time under falling confetti; each entry shows the rank, avatar, and name, with gold, silver, and bronze medal styling for the top three. **New Race** returns to setup with the current roster.

## Deployment and diagnostics

The header shows the deployment ID, and the footer debug log records profile activity and errors. The debug log is hidden unless the page is loaded with `?debug` in the URL. **Reset App State** clears this game's browser storage after confirmation.

The live server's Content Security Policy must permit same-origin JavaScript on `/duck-race/`. The controls are wired in `script.js`.
