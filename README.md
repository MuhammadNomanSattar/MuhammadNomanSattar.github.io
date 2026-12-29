# Personal website

Source of [muhammadnomansattar.github.io](https://muhammadnomansattar.github.io), the personal website of Muhammad Noman Sattar. Plain HTML, CSS and JavaScript, with no build step: open `index.html` in a browser.

- `index.html`: home page, with the introduction and contact details
- `research.html`, `studies.html`, `collaborators.html`, `talks.html`, `courses.html`, `background.html`, `photos.html`: one page each
- `css/style.css`: type, layout and colours (colours are at the top)
- `js/flow.js`: lattice Boltzmann solver for the flow on the Studies page
- `js/flow-state.js`: developed flow field that the solver starts from
- `js/main.js`: drawing, controls and the stochastic model
- `fonts/`: Alegreya and Alegreya Sans, SIL Open Font License

## How to edit the website

1. Open the [list of files](https://github.com/MuhammadNomanSattar/muhammadnomansattar.github.io) on GitHub while signed in, click the page you want to change, then click the pencil.
2. Press Ctrl + F and search for the words you want to change.
3. Change only the text between the tags, for example the words between `<h2>` and `</h2>`.
4. Press **Commit changes**. The website updates in about a minute.

To add an entry, copy a whole block from `<article>` to `</article>`, paste it below the last one and change the words. A course is one line: `<li>Course name</li>`. The Talks page has an empty block ready to copy.

To connect a Google Form, open `collaborators.html`, find the note `GOOGLE FORM` and follow it.

To add a conference photo, upload it to a folder named `photos`, then follow the note inside `photos.html`.

To change the portrait or the wide cover picture, upload a new one with the same name, `portrait.jpg` or `cover.jpg`. The current cover is a [free photo from Pexels](https://www.pexels.com/photo/picturesque-view-of-ouro-preto-brazil-31038107/).

To undo a mistake, open the file's **History**, open the last good version and copy its text back.

If you change a file in `css/` or `js/`, also raise the number after `?v=` in every `.html` file, so browsers load the new file at once.

The menu is repeated in every `.html` file, so a new page has to be added to the menu in all of them.
