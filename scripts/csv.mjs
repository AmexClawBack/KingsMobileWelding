export const csv = (rows) =>
  rows
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            String(value ?? '')
              .replaceAll('"', '""')
              .replace(/\s+/g, ' ')
              .trim() +
            '"',
        )
        .join(','),
    )
    .join('\n') + '\n'
