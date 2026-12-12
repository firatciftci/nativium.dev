function weave(
  width: number,
  height: number,
  isOver: (column: number, row: number) => boolean,
): Array<Array<boolean>> {
  return Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (__, column) => isOver(column, row)),
  );
}

export const weaves = [
  weave(2, 2, (column, row) => (column + row) % 2 === 0),
  weave(4, 4, (column, row) => (column + row) % 4 < 2),
  weave(12, 4, (column, row) => {
    const lean = column < 6 ? column : 11 - column;
    return (lean + row) % 4 < 2;
  }),
  weave(4, 4, (column, row) => column < 2 === row < 2),
  weave(5, 5, (column, row) => (column * 2 + row) % 5 === 0),
  weave(10, 10, (column, row) => {
    const distance = Math.abs(column - 4.5) + Math.abs(row - 4.5);
    return Math.floor(distance) % 3 === 0;
  }),
];
