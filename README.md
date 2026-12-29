# Semester Loop

A clickable concept prototype for **Product Decode 2026** (PMTech Club, IIM Calcutta) by **Team BlueRock**.
It shows how Gemini Notebook could help an Indian college student through one course and one semester.
It is not a Google product. Arjun, his class and the dates are made up.

## The story

| Step | What happens |
|---|---|
| 1. The CR shares one notebook | The class representative adds files once. The whole class has them |
| 2. Night before the viva | **Hot Seat** checks your assignment, then asks you about it aloud |
| 3. Group presentation | **Group Hot Seat** asks you about someone else's slide |
| 4. Night before the exam | **Night-Before Plan** tests first, then fixes only what you don't know |
| 5. A month after the exam | An interview shows what you can still explain, with no hints |

Jump straight to a step by adding `#join`, `#viva`, `#group`, `#exam` or `#month` to the link.

## Put it online with Vercel

1. In Vercel choose **Add New > Project** and import this repository.
2. Framework preset: **Other**. Leave the build settings empty.
3. Under **Environment Variables** add `GEMINI_API_KEY` with a key from [Google AI Studio](https://aistudio.google.com/apikey).
4. Press **Deploy**.

Without a key the whole story still works, and answers are checked on the device.
With a key, voice answers, grading, chat and checking your own file use Gemini.
Never put the key in this repository.

Optional: `GEMINI_MODEL` picks another model. The default is `gemini-3.8-flash`, with `gemini-3.5-flash-lite` as a backup.

## Files

- `app.js` screens and actions, `engine.js` memory model and planner, `data.js` sample course
- `api/gemini.js` server function that holds the key
- `samples/` two PDFs to try with **Another file of yours**
- `research/` the simulation and idea checks behind the solution

Icons: Material Design icons, Apache 2.0.
