# Bank statement CSV formats

What the CSV download from each US bank and card actually looks like: the header row, the column order, the date format, how money out is shown, extra lines above or below the data, and the delimiter and quoting.

Every row was read from a named public source, mostly test files and rules files in open-source importers, on the date in the row. Nothing is written from memory. A row says "Not tested here" unless the BooksReady converter was run on a sample in that layout.

The same table, with notes per bank, is at https://booksready.org/bank-statement-csv-format

Repository: https://github.com/booksready/bank-formats (download a zip from the green Code button, or `git clone https://github.com/booksready/bank-formats.git`).

## Files

| File | What it holds |
|---|---|
| `bank-statement-csv-format.csv` | One row per bank and account type. UTF-8, comma separated, CRLF line ends. |
| `bank-statement-csv-format.json` | The same rows as JSON, with the column list and the date of the last change. |
| `more-sources.csv` | Second sources that back up a row (bank, source, URL when there is one). |

## Columns

| Column | Meaning |
|---|---|
| Bank | The bank or card issuer |
| Account | Checking, savings, credit card, or the download name the bank uses |
| Header row | The first line of the file exactly as written, or "No header row" |
| Column order | Each column in order, with what it holds |
| Date format | The date pattern, with an example from the source |
| Money out | How a payment or purchase is shown: a minus sign, a separate column, or a positive number on a card |
| Extra lines | Summary tables, balance lines or blank lines around the data, and row order |
| Delimiter and quoting | The separator and when fields are quoted |
| Source type | What kind of source the row was read from |
| Source | The project and the file in it |
| Date read | When the source was read (YYYY-MM-DD) |
| BooksReady converter | "Read (tested on a sample in this layout)" or "Not tested here" |
| Page | The BooksReady page for that bank, when there is one |

## Missing a bank?

Open an issue with the bank, the account type and a public source for the layout (a help page, an importer's test file, a published sample). Do not send a real statement.

## Tests

```
npm test
```

The tests check that the CSV and the JSON hold the same rows and that every row names its source and read date.

## Licence

CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Free to copy, share and adapt, including in commercial software, as long as you give credit. Credit it as: BooksReady, booksready.org.

Made by BooksReady. The converter that uses these layouts is free in the browser at https://booksready.org and as a command-line tool, `booksready` (https://github.com/booksready/booksready-cli). Questions: hello@booksready.org
