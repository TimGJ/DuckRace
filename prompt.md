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