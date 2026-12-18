# LeakLens | Technical report

## Problem and objective

Before sharing a memo, a team wants to locate potentially sensitive fields. If a copy later reappears, the team also wants to know which issued version it resembles. LeakLens separates these questions into a content review and a reference lookup.

## Architecture

The browser reads a selected UTF-8 file or pasted text. The engine evaluates each line against four regular expressions. It returns category, line number, severity and points. The interface displays up to 100 findings, exports all findings as CSV and keeps a session summary. Source text remains visible in the input until cleared. The application makes no external API requests.

## Scoring

| Signal | Points per match |
|---|---:|
| Recognized private key header | 60 |
| Possible secret assignment with at least six value characters | 45 |
| Ten-digit Indian mobile pattern starting with 6–9 | 15 |
| Email-like pattern | 10 |

The total is capped at 100. Zero means no match, 1–14 is low, 15–44 medium and 45–100 high. The weights are illustrative. They do not estimate breach probability. Matches can overlap. The demo gives 10 + 10 + 45 + 15 = 80.

## Copy tracking

The browser generates a 128-bit random identifier with Web Crypto and appends it as a visible reference line. A separate JSON register maps the identifier to an alias. Exactly one recognized reference is required. This method is easy to explain and test, but the label can be copied, removed or changed. No content integrity check is performed. A colleague forwarding the document could preserve the same reference. Never use a match alone to assign blame.

## Evaluation

The nine engine checks cover the sample score and count, omission of the sample secret from results, clean text, score saturation, line numbering, recognized references, unknown references and multiple references. Run them with Node.js. These checks do not measure real-world accuracy or verify the browser interface.

## Manual acceptance checks

| Action | Expected result |
|---|---|
| Open samples/demo.txt with Open file | Four findings including a possible secret on line 4 |
| Export CSV | Four data rows with no original values |
| Issue two copies to different aliases | Different reference lines |
| Reload, import register and check first copy | First alias returned |
| Delete reference from recovered text | No attribution |
| Scan an ordinary sentence | Zero matches |

## Limitations and next steps

Formatting changes can hide a real value and dummy data can trigger alerts. The register is unencrypted. Imports have a 200,000-byte limit, so use small demo batches. Keep downloads outside the repository. Further work could evaluate precision and recall on labeled synthetic data, add document parsers and test authenticated copy references.
