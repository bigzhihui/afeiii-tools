import { codesByCategories } from './http-status-codes.constants';
import { zhStatusCodes } from './http-status-codes.zh';

export function searchStatusCodes(input: string, chinese: boolean) {
  const query = input.trim().toLowerCase().replace(/\s+/g, ' ');
  const status = /^(?:http\/\d+(?:\.\d+)? )?(\d{3})(?: |$)/.exec(query);
  const group = /^([1-5])xx$/.exec(query);

  return codesByCategories.map(({ category, codes }) => {
    const matches = codes.filter(({ code, name, description, type }) => {
      if (status) {
        return String(code) === status[1];
      }
      if (group || /^\d+$/.test(query)) {
        return String(code).startsWith(group?.[1] ?? query);
      }

      const zh = zhStatusCodes[code];
      return [name, description, category, type, zh.name, zh.description].some(text => text.toLowerCase().includes(query));
    });

    return {
      category,
      codes: matches.map(code => chinese ? { ...code, ...zhStatusCodes[code.code] } : code),
    };
  }).filter(({ codes }) => codes.length);
}
