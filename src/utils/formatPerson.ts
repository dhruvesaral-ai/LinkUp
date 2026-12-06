import { ageFromIsoDate } from './age';

export function formatNameWithAge(name: string, dateOfBirth: string): string {
  const age = ageFromIsoDate(dateOfBirth);
  if (age == null) {
    return name;
  }
  return `${name}, ${age}`;
}