# Take Me Forward

My engineer training: 1000 LeetCode problems in Python, plus AI engineering, shell, DevOps, system design and computer science.

| Folder | What is inside |
|---|---|
| [notes/PROGRESS.md](notes/PROGRESS.md) | Everything I have done, with links (made by the first sync) |
| `notes/problems/` | One note per problem: my notes, my code, status |
| `notes/lessons/` | One note per engineering lesson |
| `notes/own/` | Notes I write by hand |
| `my-solutions/` | My Python solutions as files |
| [solutions/](solutions) | 143 core problems, 292 tested approaches. Run any file to test it |
| `site/` | The training website |
| `tools/` | Scripts that build the site data and sync the notes |

## The site's pages

- **The room** (room.js): the site opens in a 3D developer bedroom (Three.js): oak floor, a desk with a monitor that types the solution to your real next problem, a laptop, a desk lamp, an LED glow and a PC with glowing fans, a bookshelf, a cork board, a training mat, a bed with fairy lights, a wall clock on the real time, and a city outside the window that follows the clock, with its light falling through the window. A gold gem and a "now" label mark where the plan wants you; hovering lights a place up. Once a day a short wake-up scene plays at your wake time (the alarm, out of bed, water, to the PC); Skip ends it, and it does not play when the device asks for reduced motion. Then the character follows the day plan on his own (PC for study and work blocks, bookshelf for English, mat for exercise, bed for sleep), and the card at the top shows the block, the time left and the next block. The window's skyline and the light follow the real clock. Click a place or a button: the PC zooms into the monitor and opens your next problem, the bookshelf opens Learn, the board GSoC, the mat Body. Back from a problem flies out of the monitor. Menu opens every page; the old list is at **Today** (#today).
- **Today**: the mission, routine and the block you should be in right now. Check in each morning (sleep, energy) and the day adapts: Light after poor sleep, low energy or 3+ days away; Beast after 7+ hours and high energy; one catch-up problem after a missed day. Pick Light, Normal or Beast yourself, or leave it on Auto.
- **Study notes and the daily video** (notes.js, `site/data/notes.json`): before the problems on Today, a short note on today's topic (its main power, key operations with Python and Big-O, and the patterns your problems use), then one Chai aur Code video. The full note for each of the 25 topics (Problems, any topic box, or a problem page) covers what it is, every operation and its cost, why we use it, how to spot it, a tested Python toolkit, traps, the topic's patterns, its videos and study links. The video is the one for one of today's problems if Chai aur Code made one, else the topic's concept video, else the next in the series (71 videos). Mark Watched for 5 XP and a note studied for 10 XP. If you change notes.json, bump `DV` in app.js.
- **Task timer** (timer.js): every task (Today's mission, the Day blocks, upsolves and the problem page) has a Start button. It opens a bar at the bottom with a live clock, Pause, Done, and Solved for problems. It alerts you when the planned time is up (20, 40 or 60 minutes by difficulty, or the block's length) and saves the minutes to that day's log. You get 1 XP per 10 focused minutes, at most 30 a day.
- **Game layer** (game.js): 35 badges, a level-up moment, and a character on Today that gains gear (a headband at level 5, a belt at 15, a cape at 30, shoulder guards at 50, a crown at 80, a gold aura at 100). It adds a daily quest bar, a weekly report (on Today on Sunday and Monday, always on Progress), a share card (a PNG of your level, streak and badges) and reminders (Setup: an .ics calendar file with your study block, a 19:00 mission check and both contests, plus in-tab notifications).
- **Contest**: a countdown to the next LeetCode weekly and biweekly contest in your time zone. It warns you when a contest falls inside your sleep and tells you to take it as a virtual contest at your wake time. It also has:
  - the 90-minute plan (Q1 to Q4 time budgets) and your stage (two, three or four solves) from your last 3 contests;
  - a contest week (upsolve, virtual contest, speed drill);
  - a constraints-to-complexity table and a Python contest kit;
  - a log with your rating line and an upsolve list that appears on Today.
- **Your LeetCode** (on the Contest page): your public profile numbers. To bring in every problem you have solved, run the snippet shown there in your signed-in leetcode.com tab and paste the result. Problems you solved before stay in your plan as re-solves, marked "Solved before", and at most one appears in a day.
- **Problems** (`#dsa`): a problem table with a solved ring by difficulty, topic chips, search, status and difficulty filters, sorting, 50 per page and Pick one. Each problem opens a split workspace: Description (the full LeetCode statement with its examples, constraints and pictures, then hints and the pattern), Solutions, Dry run and Notes tabs on the left; the Python editor with colours, line numbers and a Testcase and Result console on the right. Run uses your input; Submit runs every test and ticks the problem when all pass. Ctrl+Enter runs.
  - The statement is not stored in this repo. `site/stmt.js` loads it in the browser when a problem opens, from the open [doocs/leetcode](https://github.com/doocs/leetcode) repository pinned to one commit, rebuilds its HTML from an allow list so nothing in it can run, and keeps the last 150 in the browser. If it cannot load, the page links to LeetCode.
  - Problems without worked tests get their cases from the statement's examples: the starter gets the right parameter names, Run and Submit check the examples, and Submit says LeetCode still has hidden tests. Design problems, and examples with several valid answers, are left for you to check.
- **Pattern ladder** (`#ladder`, from the Problems page): the pattern ladder. 25 topics in order (arrays, strings, two pointers, sliding window ... DP, tries, segment trees), 298 named patterns. Each pattern has one problem that teaches it and 1-2 practice problems, and 3 checkpoint problems close each topic. Already know a topic? Tap "I know this: test out": solve its 3 checkpoints and its patterns leave your mission. Edit `site/data/ladder.json` to change the order.
- **Body** (workout.js, moves.js): one hour of training every morning, 6:00 to 7:00, right after the English hour. Each weekday has its own focus: Monday push and core, Tuesday legs and conditioning, Wednesday pull and skill, Thursday a circuit, Friday full body, Saturday skills, Sunday a walk and a long stretch. Every session is warm-up 8 min, main 35, finisher 10, cool-down 7. Start the guided session (Today or Body): the 3D figure shows each move, the timer counts holds and rests and beeps, and you type your reps. Your best sets unlock the next stage (Base, Strength, Control, Skills). All 29 moves have a 3D figure and a form video on YouTube.
- **Water**: your goal in 250 ml glasses is 35 ml per kg of body weight, plus 500 ml on training days (250 ml on Sunday) and 500 ml more on a hot day. Without a weight it uses 60 kg: 11 glasses. Tap the glasses on Today or Body as you drink; reaching the goal ticks the water habit. Set your weight in the Day check-in or on Body.
- **Date ranges** (EXAM and AFTER_P in life.js): from 1 to 11 January 2027, exam preparation runs 7:00 to 19:00 and the rest of the evening is your own. From 12 January, DevWeekends runs 7:00 to 11:00 and GSoC 11:00 to 21:00, then wind down and sleep at 21:15. The morning (DSA, English, exercise) stays the same every day.
- **GSoC** (gsoc.js): everything to learn for Google Summer of Code. It has 9 skills (Git and GitHub, the shell, Python projects, testing and CI, reading big codebases, docs, community, proposals, your org's domain), each with why it matters and free courses and videos. An 11-week plan from 12 January to the 30 March deadline sets weekly tasks (10 XP each), timed to the official 2027 dates, shown in your time zone. Log your pull requests (30 XP when merged) and your shortlisted orgs. Today shows this week and the next date; the Day plan's GSoC block shows the next task.
- **Prep** (prep.js, `site/data/prep.json`): the interview side of the plan, with a track list on the left and a dashboard. The tracks:
  - **Revision 150 and Revision 75**, picked from the 1000 (no new problems), weighted by how often each topic comes up;
  - **SQL 50**, in 7 skill groups;
  - **Six subjects**: OOP and low-level design, operating systems, databases, networks, system design and behavioral. Each has topics to tick once you can explain them, interview questions with model answers, videos and free reading;
  - **Aptitude**, with formulas and worked questions;
  - **Companies**: how Google, Amazon, Microsoft, Meta, Apple, Netflix and product companies usually interview, plus an applications tracker and a mock interview log.

  The dashboard has an interview-readiness score, your 365-day heatmap and links to good free material elsewhere. Ticks give 5 XP, SQL 10 and a mock interview 20.
- **DataCamp** (datacamp.js, `#datacamp`, linked from Today and the Library): 19 AI engineer courses, about 51 hours. First DataCamp's Associate AI Engineer for Developers track (10 courses), then RAG, agents, MCP, evals, FastAPI and the Claude API, plus 2 extras if time is left. It starts on 11 January at 20:00 to 21:00. From 12 January until your subscription end date (default 28 February 2027, change it on the page), it takes 20:00 to 21:00 and GSoC runs 11:00 to 20:00. When every course is done, the time goes back. The page shows the pace you need. 30 XP a course.
- **The challenge**: day 1 is 11 January 2027 (the start date on the Year page). Today shows the day number, your pledge, and a banner that turns coral after 18:00 if the day is not saved yet, or after a missed day ("never miss twice"). The **minimum day** (one easy problem and 10 minutes of review) keeps the chain on bad days. Tick **off social media** each night: the banner counts clean days in a row.
- **Day**: all 24 hours, minute by minute, on a wheel. Tick each block, check in (sleep, water, steps, mood, energy, habits). Change your day and prayer times at the bottom.
- **Year**: the 365 days from your start date, in 4 phases and 12 months, week by week.
- **Library**: 141 hand-picked courses, books, docs, papers and guides for an AI engineer (plus learning, health and staying current), each placed in a month of the year. Mark Reading or Done (15 XP) and keep notes. The current one shows in the Read block of your Day. Edit `site/data/library.json` to add your own.
- **Future me**: who you become by any day if you follow the plan, against your own logged pace. Log a test at each month end.

## Every day

1. Train on the site.
2. In the site: Setup, then **Download my notes**.
3. Double-click `sync-notes.bat`. It writes the notes, commits, and pushes once GitHub is connected.

## Connect GitHub (once)

1. On github.com, create an empty **public** repository named `TakeMeForward`, without a README.
2. In this folder:

```
git remote add origin https://github.com/Zain308/TakeMeForward.git
git push -u origin main
```

## Put the site online (GitHub Pages, once)

1. On github.com, open the repository, then **Settings > Pages > Build and deployment > Source: GitHub Actions**.
2. Push to main (or run the "Deploy site to GitHub Pages" workflow from the Actions tab).
3. The site is at **https://zain308.github.io/TakeMeForward/**. Every push that changes `site/` deploys it again.

On GitHub Pages your progress is saved in that browser only. Use Setup > Download my notes to move it between devices.

## Run the site on this computer

Double-click `start.bat`. Progress is then kept in that browser only, and the AI teachers are off. Use Setup > Backup to move progress between copies.

## Change the content

- `tools/src/*.txt` holds the worked solutions: `py tools/build.py` tests every approach and rebuilds the data.
- `tools/src/lessons.txt` holds the lessons: `py tools/build_lessons.py`.
