export function numberOption(value: string) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    throw new Error(`${value} is not a number`);
  }

  return numberValue;
}
