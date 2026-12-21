import { MessageType, composerize } from 'composerize-ts';
import { parse } from 'yaml';

export function convertRun(input: string) {
  const command = input.trim().replace(/\\\r?\n[ \t]*/g, ' ');
  const invalid = { yaml: '', warnings: [] as string[] };
  // The parser also accepts a bare image or a second command as arguments.
  const unquoted = command.replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, '');
  if (!/^docker[ \t]+run[ \t]+\S/.test(command) || /[\r\n]/.test(command) || /["';&|]/.test(unquoted)) {
    return invalid;
  }

  try {
    const { yaml, messages } = composerize(command);
    if (messages.some(message => message.type === MessageType.errorDuringConversion)) {
      return invalid;
    }
    const services = parse(yaml)?.services;
    const keys = Object.keys(services ?? {});
    const key = keys[0];
    if (keys.length !== 1 || !key || !services[key]?.image) {
      return invalid;
    }
    return { yaml, warnings: messages.map(message => message.value.match(/"([^"]+)"/)?.[1] ?? message.value) };
  }
  catch {
    return invalid;
  }
}
