# Semester Loop

A clickable concept prototype for **Product Decode 2026** (PMTech Club, IIM Calcutta) by **Team BlueRock**.
It shows how one class notebook, kept by the CRs (class reps), could make Gemini Notebook useful all semester.
It is not a Google product. The timetable, course outline and marks scheme are real pages from our college, used as samples. The class, other files, past papers and dates are made up. The Maggi facts are from news reports.

## The story

On a phone, use the bar at the top: the arrows move through the eight steps and **All features** opens any feature directly. A laptop also shows every feature on the left and a full explanation of the one on screen on the right: the problem, how it works, the evidence, a likely question and its limit. **Hide explanation**, at the bottom right, leaves only the phone. Adding `?app` to the link opens it that way.

| Step | Link | What it shows |
|---|---|---|
| 1. The CR (class rep) sets up | `#setup` | **Semester Setup**: timetable, outlines, marks scheme and exam notice become one calendar |
| 2. Files sort themselves | `#drop` | **WhatsApp Drop**: sorts by content, skips copies, catches date changes, reads the attendance sheet |
| 3. Arjun missed class today | `#today` | **Class Notebook**, **Attendance row**, **After-Class Recall**, **Board Merge**, **Explain Here**, **Professor Pulse**, **Lecture Shelf** |
| 4. Night before the viva | `#viva` | **Viva Simulator** |
| 5. Group presentation | `#group` | **Squad Teach-Back**: check, split, teach, rehearse |
| 6. Night before the exam | `#exam` | **Paper Decoder**, **Night-Before Plan**, **Memory Meter** |
| 7. A month after the exam | `#month` | **After-Exam Check-in** |
| 8. The next batch starts ahead | `#next` | **Senior Handover** |

## Put it online with Vercel

1. In Vercel choose **Add New > Project** and import this repository.
2. Framework preset: **Other**. Leave the build settings empty.
3. Under **Environment Variables** add `GEMINI_API_KEY` with a key from [Google AI Studio](https://aistudio.google.com/apikey).
4. Press **Deploy**.

Without a key the whole story still works, and answers are checked on the device.
With a key, Gemini handles voice answers, grading, chat, new topics, deeper slide explanations, your own board photos and checking your own file.
Never put the key in this repository.

Optional: `GEMINI_MODEL` picks another model. The default is `gemini-3.8-flash`, with `gemini-3.5-flash-lite` as a backup.

## Files

- `explain.js` the laptop explanations
- `app.js` screens and actions, `engine.js` memory model and planner, `views.js` class screens, `data.js` and `class.js` sample content
- `api/gemini.js` server function that holds the key
- `photos/` the pages used in Semester Setup
- `samples/` two PDFs to try with **Another file of yours**
- `research/` the simulation and idea checks behind the solution

Icons: Material Design icons, Apache 2.0. Board lettering: Comic Relief, SIL Open Font License (see `fonts/OFL.txt`).
