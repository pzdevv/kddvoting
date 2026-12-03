export const VOTER_TYPES = [
  { value: 'STUDENT', label: 'Student', prefix: 'ST' },
  { value: 'PARENTS_GUARDIANS', label: 'Parents/Guardians', prefix: 'PG' },
  { value: 'TEACHER_STAFF', label: 'Teacher and Staff', prefix: 'TS' },
  { value: 'VISITORS', label: 'Visitors', prefix: 'VS' },
] as const;

export type VoterType = (typeof VOTER_TYPES)[number]['value'];

export function getVoterTypeLabel(type: string): string {
  return VOTER_TYPES.find((t) => t.value === type)?.label || type;
}

export function getVoterTypePrefix(type: VoterType): string {
  const found = VOTER_TYPES.find((t) => t.value === type);
  if (!found) {
    throw new Error(`Invalid voter type: ${type}`);
  }
  return found.prefix;
}

export function extractNameInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);

  if (parts.length === 0) {
    throw new Error('Name must contain at least one letter');
  }

  if (parts.length === 1) {
    const word = parts[0].toUpperCase();
    return word.length >= 2 ? word.slice(0, 2) : `${word}${word}`;
  }

  const firstInitial = parts[0][0].toUpperCase();
  const lastInitial = parts[parts.length - 1][0].toUpperCase();
  return `${firstInitial}${lastInitial}`;
}

export function extractLastTwoDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 2) {
    throw new Error('Phone number must contain at least 2 digits');
  }
  return digits.slice(-2);
}

export function generateBaseVoterCode(type: VoterType, name: string, phone: string): string {
  const prefix = getVoterTypePrefix(type);
  const initials = extractNameInitials(name);
  const lastTwo = extractLastTwoDigits(phone);
  return `${prefix}${initials}${lastTwo}`;
}
