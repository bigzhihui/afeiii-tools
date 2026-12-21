import _ from 'lodash';

export { computeAverage, computeVariance, arrayToMarkdownTable, summarize };

function summarize(values: (number | null)[]) {
  const data = values.filter((n): n is number => n !== null);
  if (data.length === 0 || data.some(n => !Number.isFinite(n) || n < 0)) {
    return;
  }
  const mean = computeAverage({ data });
  const variance = computeVariance({ data });
  if (Number.isFinite(mean) && Number.isFinite(variance)) {
    return { mean, variance, size: data.length };
  }
}

function computeAverage({ data }: { data: number[] }) {
  if (data.length === 0) {
    return 0;
  }

  return _.sum(data) / data.length;
}

function computeVariance({ data }: { data: number[] }) {
  const mean = computeAverage({ data });

  const squaredDiffs = data.map(value => (value - mean) ** 2);

  return computeAverage({ data: squaredDiffs });
}

function arrayToMarkdownTable({ data, headerMap = {} }: { data: Record<string, unknown>[]; headerMap?: Record<string, string> }) {
  if (!Array.isArray(data) || data.length === 0) {
    return '';
  }

  const headers = Object.keys(data[0]);
  const escapeCell = (value: unknown) => String(value).replace(/([\\|])/g, '\\$1').replace(/[\r\n]+/g, ' ');
  const rows = data.map(obj => headers.map(key => escapeCell(obj[key])));

  const headerRow = `| ${headers.map(header => headerMap[header] ?? header).join(' | ')} |`;
  const separatorRow = `| ${headers.map(() => '---').join(' | ')} |`;
  const dataRows = rows.map(row => `| ${row.join(' | ')} |`).join('\n');

  return `${headerRow}\n${separatorRow}\n${dataRows}`;
}
