export type CsvRecord = Record<string, string>;

function pushCell(row: string[], cell: string) {
  row.push(cell.trim());
}

function pushRow(rows: string[][], row: string[]) {
  if (row.some((cell) => cell !== "")) {
    rows.push(row);
  }
}

export function parseCsv(text: string): CsvRecord[] {
  const rows: string[][] = [];
  const currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const nextCharacter = text[index + 1];

    if (character === '"') {
      if (inQuotes && nextCharacter === '"') {
        currentCell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && character === ",") {
      pushCell(currentRow, currentCell);
      currentCell = "";
      continue;
    }

    if (!inQuotes && (character === "\n" || character === "\r")) {
      if (character === "\r" && nextCharacter === "\n") {
        index += 1;
      }

      pushCell(currentRow, currentCell);
      pushRow(rows, [...currentRow]);
      currentRow.length = 0;
      currentCell = "";
      continue;
    }

    currentCell += character;
  }

  pushCell(currentRow, currentCell);
  pushRow(rows, currentRow);

  const [headerRow, ...dataRows] = rows;

  if (!headerRow) {
    return [];
  }

  return dataRows.map((row) =>
    headerRow.reduce<CsvRecord>((record, header, columnIndex) => {
      record[header] = row[columnIndex] ?? "";
      return record;
    }, {})
  );
}
