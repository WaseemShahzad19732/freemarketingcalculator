// Shared reading of calculator inputs: a blank or invalid field is an error, never a silent zero.
export class InputError extends Error {
  constructor(message, field) { super(message); this.name = 'InputError'; this.field = field; }
}

export const isBlank = value => value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

export function readNumber(value, label, field, { min = 0, max = 1e12, above = false, integer = false } = {}) {
  if (isBlank(value) || (typeof value !== 'string' && typeof value !== 'number')) throw new InputError(`${label}: enter a number.`, field);
  const number = Number(value);
  if (!Number.isFinite(number)) throw new InputError(`${label}: enter a number.`, field);
  if (above ? number <= min : number < min) throw new InputError(`${label}: enter ${above ? 'more than' : 'at least'} ${min}.`, field);
  if (number > max) throw new InputError(`${label}: enter no more than ${max.toLocaleString('en-US')}.`, field);
  if (integer && !Number.isInteger(number)) throw new InputError(`${label}: enter a whole number.`, field);
  return number;
}
