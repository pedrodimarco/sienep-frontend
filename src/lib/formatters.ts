/**
 * Formatea una cédula uruguaya de 6 a 8 dígitos como `X.XXX.XXX-X` (o `XXX.XXX-X`).
 */
export function formatCedula(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 6 || digits.length > 8) {
    return value;
  }
  const body = digits.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const checkDigit = digits.slice(-1);
  return `${body}-${checkDigit}`;
}

/**
 * Formatea una fecha ISO (`yyyy-MM-dd`) a `dd/MM/yyyy` para visualización.
 */
export function formatDate(isoDate?: string | null): string {
  if (!isoDate) {
    return "—";
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) {
    return isoDate;
  }
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}
