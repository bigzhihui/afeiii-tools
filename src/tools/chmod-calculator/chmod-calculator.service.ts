import type { GroupPermissions, Permissions } from './chmod-calculator.types';

function decodeDigit(value: string): GroupPermissions {
  const digit = Number(value);
  return { read: Boolean(digit & 4), write: Boolean(digit & 2), execute: Boolean(digit & 1) };
}

export function parseChmod(value: string): Permissions | undefined {
  const match = /^0?([0-7]{3})$/.exec(value.trim());
  if (!match) {
    return undefined;
  }
  const [owner, group, other] = match[1];
  return { owner: decodeDigit(owner), group: decodeDigit(group), public: decodeDigit(other) };
}

export function computeChmodOctalRepresentation({ permissions }: { permissions: Permissions }): string {
  return [permissions.owner, permissions.group, permissions.public]
    .map(({ read, write, execute }) => Number(read) * 4 + Number(write) * 2 + Number(execute))
    .join('');
}

export function computeChmodSymbolicRepresentation({ permissions }: { permissions: Permissions }): string {
  return [permissions.owner, permissions.group, permissions.public]
    .map(({ read, write, execute }) => (read ? 'r' : '-') + (write ? 'w' : '-') + (execute ? 'x' : '-'))
    .join('');
}
