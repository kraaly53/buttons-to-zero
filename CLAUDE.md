# Buttons to Zero | Claude Code handover

## Start here

Open this folder in Claude Code. **ButtonsToZeroClassic.html is the current game and its complete source.** Open it directly in a modern browser to play. No build, accounts, external assets or installation are needed. Keep the single-file game working by itself, including offline and from file://. The website adds one small PHP script for saving scores online. There is no native app project.

Suggested first message to Claude Code

> Read CLAUDE.md and inspect ButtonsToZeroClassic.html. Treat Classic as the baseline. Run the tests, explain the current behaviour and flag any issues before editing. Keep my original BlackBerry material and the earlier prototype intact.

## Files

- **ButtonsToZeroClassic.html** contains the responsive UI, styles, game engine and local scores. Edit this file for current development.
- **btz-save.php** is the online save script and **.htaccess** stops browsers caching the page. Both are uploaded beside the game.
- **previous/ButtonsToZero.html** is the first browser prototype. It varies board size from 3 to 7 and uses different difficulty targets. It is retained for comparison only.
- **original/btz.js** and **original/config.xml** are text exports of the uploaded BlackBerry source. Whitespace and line endings may differ. The XML identifies btz10 version 1.0.0.0, ryanruttan.ca, 2013, with a landscape WebWorks interface. Preserve source notices. Review contact details, author identifiers and third-party rights before public distribution.
- **original/btz-visible-text.txt** contains only the visible instructions and labels from btz.html. The legacy markup, original images, styles and platform dependencies were unavailable for packaging. This folder cannot build the legacy app. The owner has separate original uploads. Neither browser edition depends on them.
- **tests/check.cjs** exercises Classic. **tests/previous.cjs** covers the prototype. **tests/resume.cjs** covers saved unfinished boards. **tests/flow.cjs** covers screens, navigation, stats and settings. **tests/online.cjs** covers online saving and updates, and needs PHP. **tests/layout.cjs** checks tile size and fit on small screens. **tests/minimum.cjs** checks the mathematical premise independently.

## Gameplay contract

Use a 6 by 6 board. Tap the centre of a cross to decrement that cell and its orthogonal neighbours, wrapping 0 to 3. Ignore off-board neighbours. Clear every cell to win. The minimum counts below apply to Classic, packs and daily boards.

| Difficulty | Minimum taps |
| --- | ---: |
| Obvious | 3 |
| Basic | 6 |
| Simple | 9 |
| Easy | 12 |
| Average | 15 |
| Tough | 18 |
| Hard | 21 |
| Painful | 24 |
| Insane | 27 |

- Classic creates an unlimited stream of random boards. Its best score is shared across boards at each difficulty.
- Packs use 10 fixed puzzles per difficulty, 90 total. Numbering is for selection and progress. Puzzles in one pack share a minimum and are not ranked by difficulty.
- Daily uses the device's local calendar date. Difficulty cycles every nine days. The date updates on a fresh puzzle, not while an existing board sits open.
- Each tap costs one. Hint outlines a random remaining move and adds six. Undo reverses the last tap and keeps hint penalties. Restart restores the same puzzle and clears attempt penalties. Perfect requires the final score to equal the minimum. The win dialog offers replay or continuation.
- The BlackBerry version allowed four random taps at the same location to cancel and awarded Perfect at or below the nominal target. Classic caps each generated count at three to make the target exact. Packs, Daily, minimum display, the modern design and persistent hint outline are rebuild additions.

## Screens and flow

- **Home** is the landing page: Continue (only when the most recent puzzle is unfinished), difficulty, then Classic, Packs and Daily. Difficulty applies to Classic and Packs. Daily shows its own. Stats, How to play and Settings are linked at the bottom.
- **Packs** lists the ten puzzles at the chosen difficulty. **Play** has only the board, counters, Undo, Restart, Hint and, in Classic, New. New asks first when moves have been made, unless that is turned off in Settings.
- **Stats** holds totals, the Daily streak and records by difficulty. **How to play** holds the rules. **Settings** holds preferences, clearing boards, resetting scores and About with the version number. Update **version** in the script for each release.
- Each screen has a URL hash, so browser and phone back buttons move between them. **go**, **home** and **render** handle this, and the depth in history state records how far Home is.

## Code map and invariants

The script uses zero-based row-major indices. **open** picks a puzzle and shows the board. **fresh** sets the score key and seed. **generate** builds the solution vector, **reset** applies its inverse moves to zero, and **cross** clips the neighbours. **shift** updates both the visible board and remaining plan modulo four. **play** manages history, completion and records. **draw** updates the UI. **drawHome**, **drawPacks**, **drawStats** and **drawSettings** fill the other screens. **keep** saves the unfinished board on every draw, and **fresh** resumes it through **reset** unless called with true.

The board equals the cross matrix times the remaining plan modulo four. For this specific 6 by 6 board the matrix has no nonzero null pattern modulo two. The test enumerates the 64 possible first rows, each of which forces every following row. A null pattern modulo four must therefore be even. Dividing by two gives another null pattern modulo two, so the original is zero modulo four. The unique tap counts from 0 to 3 give the shortest total. Different orders can be equally optimal. Recheck the proof before changing dimensions or neighbour rules.

## Persistence and compatibility

Classic stores JSON under localStorage key **btz.classic.v1**. Keys are classic:D, pack:D:N and day:YYYY-MM-DD. D and N are zero-based. The pack and day keys also seed the generator. Preserve the seed function, generation order and keys or version and migrate them together. Otherwise existing scores may describe different boards. The prototype uses btzScores separately.

Scores belong to a browser profile and origin. Moving the HTML file can affect file-based storage. Existing player scores are not in this archive. Reset scores clears all Classic modes. If storage is blocked the app keeps session scores only.

Unfinished boards are stored separately under **btz.boards.v1**, using the same keys, with the chosen difficulty (level) and the most recent mode, difficulty and puzzle number. Saves from before the landing page, which used a places list, are still read. Preferences are under **btz.settings.v1**. There is one per Classic difficulty, one per pack puzzle and one for today's Daily. Classic saves its random solution vector. Packs and Daily regenerate theirs from the seed. Taps, hint penalties and the outlined hint are all restored. Winning removes the save. New puzzle replaces the Classic board, Restart returns to zero moves, and older Daily boards are dropped once the date changes. Invalid saves are ignored. Reset scores leaves unfinished boards alone.

## Online save

Scores sync to **btz-save.php** under a random Save ID kept in **btz.sync.v1**. Nothing else is sent, and there are no names or accounts. The app syncs on opening, after a new best, on returning to the foreground and on reconnecting. Stats are worked out from scores, so they follow along. Unfinished boards and preferences stay on the device.

The server merges by keeping the lowest score for each puzzle, so devices sharing an ID cannot overwrite each other. Resetting scores raises **resets**. The higher count wins, which clears the other devices too. The server accepts only valid keys and possible scores, so update **clean_scores** with any change to keys, minimums or the Daily cycle.

Records live on the server in **btz-saves/**, created by the script beside itself. The deploy never uploads or deletes that folder. It is the only copy of the online saves, so do not remove it.

## Deploying and updates

A push to main uploads the game as index.html, btz-save.php and .htaccess. The workflow stamps the commit ID and date into the **build** and **built** meta tags. An open game compares its build with the server's shortly after opening, on returning to the foreground and every 10 minutes. Home updates by itself. Other screens show a bar, and the board survives the update. Settings shows the version and build. Give the owner the build ID after each release, once the deploy has succeeded.

## Verification

From this directory with Node.js installed, run the following commands. The browser checks use Playwright with installed Google Chrome in an isolated profile. The game itself needs neither tool.

```sh
node tests/minimum.cjs
npm install --no-save --no-package-lock playwright
node tests/check.cjs
node tests/resume.cjs
node tests/flow.cjs
node tests/online.cjs
node tests/layout.cjs
node tests/previous.cjs
```

The Classic test checks all 90 pack boards, undo, perfect completion, a daily detour with hints, reload and score reset. Expected counts are 90 unique boards, 91 saved results including Daily, then 0 after reset. The prototype test solves 90 random samples. Tests use internal functions and print viewport measurements. The layout test requires tiles of at least 44px with no scrolling on common phone sizes. In landscape the controls sit beside the board. Tests do not replace manual touch, keyboard and visual checks. After UI changes check phone portrait, landscape and desktop, the board edges, hint visibility, dialogs and score persistence.

## Open decisions

No next feature is assumed. Potential improvements include installing to the home screen with offline play and offering score export. Confirm changes with the owner before changing game rules or starting a native port.

