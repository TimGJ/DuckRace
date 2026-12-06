# Duck Race timer

I wish to create an animated duck race timer, which can be accessed via the web.
The source code is available at https://github.com/TimGJ/DuckRace.git.

It should have the following features.

## List of participants

It should allow a list of up to 20 participants to be managed. 
Participants can be selected from a list of named profiles. 
Three buttons ("Create", "Modify", "Delete") allow for direct profile management. 
"Create" and "Modify" open a dialog to enter or edit profile details using a direct visibility toggle for maximum reliability. 
In the profile manager, users can type or paste a list of names (one per line). 
The application includes on-screen diagnostic logging and a deployment ID for verification.
The main race setup shows the current participant list, where individual names can be edited (using the ✎ icon) or removed (using the ✖ icon).
Profiles are stored in the browser's local storage.

## Timer

It should allow a timer duration to be set (5 to 300 seconds), with a default of 10 seconds. 
The timer can be started, and the time remaining is displayed during the race. 
The race can be stopped manually at any time.

## Display

The race track should display exactly as many lanes as there are participants, with lanes scaling to fit the display area.
Each participant is represented by a unique avatar, randomly selected from a set of available variations for the chosen theme.
All avatars and their name labels (positioned behind the avatars) should face to the right, towards the finish line.

The following set of avatars and themes should be available:
* **Celebrity Ducks**: Avatars are 100 custom duck-themed celebrity faces. These are displayed as circular profile pictures.
* **Celebrity Santas**: Avatars are 100 custom Santa-themed celebrity faces. These are displayed as circular profile pictures.

The display will show a start and finish line, across which the participants will race. The speed of the animation is determined by the total timer duration.

## Leader board

At the end of the race, the participants will be ranked by their finishing position (or distance covered if the timer expires) and their names will be displayed on a leaderboard. 
The leaderboard displays each participant's rank, avatar, and name. 
The top three finishers (if applicable) are highlighted with gold, silver, and bronze backgrounds and borders.
The "New Race" button is positioned clearly below the list.

## Known Issues & Troubleshooting (Profile Handler)

Despite multiple redesigns, the profile management system (Create, Modify, Save, Close buttons) has experienced persistent reliability issues in some environments. 

### Current Status & Fixes Attempted:
* **Event Binding**: Moved from standard event listeners to explicit `window` object binding (e.g., `window.showModal`) and inline `onclick` attributes in HTML to bypass potential script parsing or execution delays.
* **Visibility**: Switched from CSS class-based toggling (`.hidden`) to direct DOM style manipulation (`element.style.display = 'flex'`) with `!important` overrides to prevent CSS specificity conflicts.
* **Z-Index**: The modal `z-index` is set to the maximum allowed integer (`2147483647`) to ensure it isn't blocked by invisible layout overlays.
* **Diagnostics**: 
    * A **Deployment ID** (currently `2026-12-06-2000`) is visible in the header and modal to verify the latest version is served.
    * An **On-screen Debug Log** (bottom-right) captures function calls and errors in real-time.
    * A **"Check JS"** button in the header verifies if `showModal` is globally defined.
    * A **"Hard Close Modal"** emergency button is provided in the header.
    * A **"Reset App State"** button (red) in the header allows users to clear `localStorage` and reload the page if the application state becomes corrupted.

### Remaining Problem:
Users have reported that while the modal may open, the "Save Profile" and "Close" buttons inside the modal frequently fail to respond, even with inline `onclick` handlers and global scope functions. This suggests a potential conflict with how the browser handles the modal's DOM tree or script execution within that specific container. If issues persist despite the "Reset App State" tool, successors should investigate if the modal should be moved to a completely different implementation (e.g., native `<dialog>` element or a separate page).