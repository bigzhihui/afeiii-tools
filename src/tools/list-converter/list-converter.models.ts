import type { ConvertOptions } from './list-converter.types';
import { byOrder } from '@/utils/array';

export function convert(list: string, options: ConvertOptions): string {
  // Compare the same text users will see, after normalization.
  let items = list.split(/\r\n?|\n/)
    .map(item => options.trimItems ? item.trim() : item)
    .filter(Boolean)
    .map(item => options.lowerCase ? item.toLowerCase() : item);

  if (!items.length) {
    return '';
  }
  if (options.removeDuplicates) {
    items = [...new Set(items)];
  }
  if (options.reverseList) {
    items.reverse();
  }
  else if (options.sortList) {
    items.sort(byOrder({ order: options.sortList }));
  }

  const lineBreak = options.keepLineBreaks ? '\n' : '';
  const result = items.map(item => options.itemPrefix + item + options.itemSuffix).join(options.separator + lineBreak);
  return [options.listPrefix, result, options.listSuffix].filter(Boolean).join(lineBreak);
}
