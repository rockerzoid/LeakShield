# LeakLens

A browser-based cybersecurity prototype for reviewing sensitive text and tracing recipient-specific document copies. Built with HTML, CSS and plain JavaScript. No server, API keys or installation required.

## Try it in one minute

1. Extract the complete folder. Open **index.html** in a modern browser. Keep both JavaScript files and the stylesheet beside it.
2. Select **Load example**. The synthetic briefing produces four matches and an 80/100 review score.
3. Select **Export CSV**. The report contains categories, points and line numbers without the original values.
4. Open **History** to compare scans in this tab.

## Demonstrate document tracing

In **Trace a copy**, enter a sample memo and alias Team-A. Click **Download copy**. Repeat for Team-B using the same memo. The last line of each copy contains a different random reference.

Save the private register after issuing both copies. Open one downloaded text file in a text editor and paste its entire contents into the recovered-copy field. Click **Check copy**. After a reload, load the saved register before checking. Removing the reference prevents a match.

**Keep copies and registers private.** Anyone with the register can read the aliases. A reference identifies a distributed copy. It cannot establish who shared it or whether the text changed.

## Project map

| Path | Purpose |
|---|---|
| index.html and style.css | Dashboard structure and responsive layout |
| engine.js | Detection rules, scoring and reference lookup |
| app.js | Local file reading, interface, history and downloads |
| samples/demo.txt | Synthetic input for a repeatable demo |
| tests/check.js | Nine automated checks using Node.js |
| docs/report.md | Design, evaluation and limitations |

## Test

With Node.js installed, run `node tests/check.js` from this folder. No npm packages are required. For a manual check, scan the example, replace it with plain text and click Run scan. The second score should be zero. Reload to clear the session.

## Scope

This is a rule-based educational project. It checks selected text files supplied by the user, with a 200,000-byte file limit. It does not check breach databases, monitor networks, identify an employee, train an AI model or parse PDFs and Word files. Review every result manually. Use authorized test data only.

[Read the technical report](docs/report.md)
