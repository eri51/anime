export function formatScore(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function formatAxisValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}

export function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
}
