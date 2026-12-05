# Linear Algebra Studio

An interactive study companion for **[3Blue1Brown's *Essence of Linear Algebra*](https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab)** by Grant Sanderson.

It's a single self-contained file. Each chapter embeds its video, and clicking a key moment jumps the player to that spot. YouTube refuses to embed videos on pages opened straight from disk, so serve the folder:

```sh
./start.command          # macOS: or double-click it in Finder
# or: python3 -m http.server 8000, then open http://localhost:8000
```

(Opened as a plain file, everything else works and the key-moment links open YouTube at the right time instead.)

## Credit

**All credit for the material belongs to Grant Sanderson / [3Blue1Brown](https://www.3blue1brown.com).** The series, its order of ideas, its examples and its geometric way of teaching linear algebra are his. This project only exists to help people study alongside his videos: please watch them on [YouTube](https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab) or [3blue1brown.com](https://www.3blue1brown.com/topics/linear-algebra), and consider [supporting him on Patreon](https://www.patreon.com/3blue1brown).

This is an **unofficial, fan-made** project. It is not affiliated with or endorsed by 3Blue1Brown. It contains no video, audio or transcript text from the series. Chapter summaries, labs, practice problems and quizzes are original. Timestamps link to the official videos and were located using 3Blue1Brown's public [captions repository](https://github.com/3b1b/captions). The visual style (dark grid, green î, red ĵ, yellow vectors) is a tribute to his animations.

## What's inside

For each of the 16 videos:

- **How the video builds it**: a summary of the argument and a timeline of links into the key moments
- **Hands-on labs** (36 in total): drag basis vectors, animate transformations in 2D and 3D, turn a λ knob to find eigenvalues, translate between coordinate systems, test linearity of operators on functions…
- **Practice**: 74 randomly generated problem types with hints and worked solutions (answers accept fractions and `sqrt(…)`)
- **Pause and ponder**: the puzzles from the videos, with answers to reveal
- **Beyond the video**: where each idea leads, including connections to machine learning
- **Concept check**: short multiple-choice quizzes with explanations

Plus a free transformation lab, mixed review across chapters and a cheat sheet. Progress is stored in your browser's localStorage.

## Building

Sources live in `src/`. To rebuild `index.html`:

```sh
python3 src/build.py
```

`src/moments.py` regenerates `src/moments.json` (the timestamps) from a local clone of [3b1b/captions](https://github.com/3b1b/captions).

## License

The code in this repository is MIT licensed (see `LICENSE`). That license covers only the original code and text written for this project; it does not cover any 3Blue1Brown material, names or videos, which remain the property of their owner.
