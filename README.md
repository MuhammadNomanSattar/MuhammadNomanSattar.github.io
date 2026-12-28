# Personal website

Source of [muhammadnomansattar.github.io](https://muhammadnomansattar.github.io), the personal website of Muhammad Noman Sattar. Plain HTML, CSS and JavaScript, with no build step: open `index.html` in a browser.

- `index.html`: all the text
- `css/style.css`: type, layout and colours (colours are at the top)
- `js/flow.js`: lattice Boltzmann solver for the flow at the top of the page
- `js/flow-state.js`: developed flow field that the solver starts from
- `js/main.js`: drawing, controls and the stochastic model
- `fonts/`: Alegreya and Alegreya Sans, SIL Open Font License

## How to edit the website

1. Open [`index.html`](https://github.com/MuhammadNomanSattar/muhammadnomansattar.github.io/edit/main/index.html) on GitHub while signed in.
2. Press Ctrl + F and search for the words you want to change.
3. Change only the text between the tags, for example the words between `<h3>` and `</h3>`.
4. Press **Commit changes**. The website updates in about a minute.

To add an entry, copy a whole block from `<article>` to `</article>`, paste it below the last one and change the words. A course is one line: `<li>Course name</li>`. The Talks section has an empty block ready to copy.

To change the photo, upload a new picture with the same name, `portrait.jpg`.

To undo a mistake, open the file's **History**, open the last good version and copy its text back.

If you change a file in `css/` or `js/`, also raise the number after `?v=` in `index.html`, so browsers load the new file at once.
