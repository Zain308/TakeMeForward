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

## Every day

1. Train on the site.
2. In the site: Setup, then **Download my notes**.
3. Double-click `sync-notes.bat`. It writes the notes, commits, and pushes once GitHub is connected.

## Connect GitHub (once)

Create an empty repository on github.com named `TakeMeForward`, without a README. Then, in this folder:

```
git remote add origin https://github.com/YOUR-NAME/TakeMeForward.git
git push -u origin main
```

## Run the site on this computer

Double-click `start.bat`. Progress is then kept in that browser only, and the AI teachers are off. Use Setup > Backup to move progress between copies.

## Change the content

- `tools/src/*.txt` holds the worked solutions: `py tools/build.py` tests every approach and rebuilds the data.
- `tools/src/lessons.txt` holds the lessons: `py tools/build_lessons.py`.
