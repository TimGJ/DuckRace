# Duck Race timer

I wish to create an animated duck race timer, which can be accessed via the web.

It should have the following features.

## List of participants

It should allow a list of up to 20 participants to be managed. 
Participants can be added individually or via a bulk import dialog into which a list of names (one per line) can be copied and pasted.
Each participant's name can be edited (using the ✎ icon) or removed (using the ✖ icon) from the list.

These lists can be stored and retrieved as named profiles, allowing the same team to be used for multiple races. 
The application should support saving new profiles, loading existing ones, and deleting profiles that are no longer needed.
Loading a profile should also allow for editing and re-saving.

## Timer

It should allow a timer duration to be set (5 to 300 seconds). 
The timer can be started, and the time remaining is displayed during the race. 
The race can be stopped manually at any time.

## Display

The race track should display exactly as many lanes as there are participants, with lanes scaling to fit the display area.
Each participant is represented by a unique avatar, randomly selected from a set of 20 variations for the chosen theme.
All avatars and their name labels (positioned behind the avatars) should face to the right, towards the finish line.

The following sets of avatars and themes should be available:
* **Ducks on a Street**: Avatars are whole rubber ducks (side-view, right-facing) in various colors and costumes. The background features a street-themed track.
* **Santas in Sleighs**: Avatars are variations of Santa Claus. The background features a snowy track.
* **Fish Under the Sea**: Avatars are various sea creatures. The background features an underwater-themed track.

The display will show a start and finish line, across which the participants will race. The speed of the animation is determined by the total timer duration.

## Leader board

At the end of the race, the participants will be ranked by their finishing position (or distance covered if the timer expires) and their names will be displayed on a leaderboard. 
The leaderboard uses automatic numbering for the ranks, and the "New Race" button is positioned clearly below the list.