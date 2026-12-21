<script setup lang="ts">
import {
  formatISO,
  formatISO9075,
  formatRFC3339,
  formatRFC7231,
  fromUnixTime,
  getTime,
  isValid,
  parseISO,
} from 'date-fns';
import type { DateFormat, ToDateMapper } from './date-time-converter.types';
import {
  dateToExcelFormat,
  dateToObjectId,
  excelFormatToDate,
  isExcelFormat,
  isISO8601DateTimeString,
  isISO9075DateString,
  isMongoObjectId,
  isRFC3339DateString,
  isRFC7231DateString,
  isTimestamp,
  isUTCDateString,
  isUnixTimestamp,
} from './date-time-converter.models';
import { withDefaultOnError } from '@/utils/defaults';
import { useValidation } from '@/composable/validation';
import { useStyleStore } from '@/stores/style.store';

const inputDate = ref('');
const styleStore = useStyleStore();

const toDate: ToDateMapper = date => new Date(date);

const formats: DateFormat[] = [
  {
    name: 'JS locale date string',
    fromDate: date => date.toString(),
    toDate,
    formatMatcher: () => false,
  },
  {
    name: 'ISO 8601',
    fromDate: formatISO,
    toDate: parseISO,
    formatMatcher: date => isISO8601DateTimeString(date),
  },
  {
    name: 'ISO 9075',
    fromDate: formatISO9075,
    toDate: parseISO,
    formatMatcher: date => isISO9075DateString(date),
  },
  {
    name: 'RFC 3339',
    fromDate: date => formatRFC3339(date, { fractionDigits: date.getMilliseconds() ? 3 : 0 }),
    toDate: parseISO,
    formatMatcher: date => isRFC3339DateString(date),
  },
  {
    name: 'RFC 7231',
    fromDate: formatRFC7231,
    toDate,
    formatMatcher: date => isRFC7231DateString(date),
  },
  {
    name: 'Unix timestamp',
    fromDate: date => String(Math.floor(date.getTime() / 1000)),
    toDate: sec => fromUnixTime(+sec),
    formatMatcher: date => isUnixTimestamp(date),
  },
  {
    name: 'Timestamp',
    fromDate: date => String(getTime(date)),
    toDate: ms => new Date(Number(ms)),
    formatMatcher: date => isTimestamp(date),
  },
  {
    name: 'UTC format',
    fromDate: date => date.toUTCString(),
    toDate,
    formatMatcher: date => isUTCDateString(date),
  },
  {
    name: 'Mongo ObjectID',
    fromDate: dateToObjectId,
    toDate: objectId => new Date(Number.parseInt(objectId.substring(0, 8), 16) * 1000),
    formatMatcher: date => isMongoObjectId(date),
  },
  {
    name: 'Excel date/time',
    fromDate: date => dateToExcelFormat(date),
    toDate: excelFormatToDate,
    formatMatcher: isExcelFormat,
  },
];

// Keep an explicit choice across edits, even for ambiguous values such as 45292.
const selectedFormat = ref(-1);
const now = useNow({ interval: 1000 });

const { t, locale } = useI18n();

const formatLabels: Record<string, string> = {
  'JS locale date string': 'tools.date-converter.formats.jsLocale',
  'ISO 8601': 'tools.date-converter.formats.iso8601',
  'ISO 9075': 'tools.date-converter.formats.iso9075',
  'RFC 3339': 'tools.date-converter.formats.rfc3339',
  'RFC 7231': 'tools.date-converter.formats.rfc7231',
  'Unix timestamp': 'tools.date-converter.formats.unixTimestamp',
  'Timestamp': 'tools.date-converter.formats.timestamp',
  'UTC format': 'tools.date-converter.formats.utcFormat',
  'Mongo ObjectID': 'tools.date-converter.formats.mongoObjectId',
  'Excel date/time': 'tools.date-converter.formats.excelDateTime',
};

const getFormatLabel = (name: string) => formatLabels[name] ? t(formatLabels[name]) : name;

const formatOptions = computed(() => [
  { label: t('tools.date-converter.auto'), value: -1 },
  ...formats.map(({ name }, i) => ({ label: getFormatLabel(name), value: i })),
]);

const currentFormat = computed(() => {
  if (selectedFormat.value !== -1) {
    return formats[selectedFormat.value];
  }
  const input = inputDate.value.trim();
  if (!input) {
    return formats.find(format => format.name === 'Timestamp');
  }
  return formats.find(format => format.formatMatcher(input));
});

const normalizedDate = computed(() => {
  const input = inputDate.value.trim();
  if (!input) {
    return now.value;
  }
  const format = currentFormat.value;
  if (!format || (format.name !== 'JS locale date string' && !format.formatMatcher(input))) {
    return undefined;
  }
  return withDefaultOnError(() => format.toDate(input), undefined);
});

const validation = useValidation<string>({
  source: inputDate,
  watch: [selectedFormat, locale],
  rules: computed(() => [{
    message: t('tools.date-converter.invalidForFormat'),
    validator: () => isValid(normalizedDate.value),
  }]),
});

function formatDateUsingFormatter(formatter: (date: Date) => string, date?: Date) {
  if (!date || !validation.isValid) {
    return '';
  }

  return withDefaultOnError(() => formatter(date), '');
}
</script>

<template>
  <div>
    <div class="date-entry">
      <c-input-text
        v-model:value="inputDate"
        :label="t('tools.date-converter.inputLabel')"
        autofocus
        :placeholder="t('tools.date-converter.inputPlaceholder')"
        clearable
        test-id="date-time-converter-input"
        :validation="validation"
      />

      <c-select
        :key="locale"
        v-model:value="selectedFormat"
        :label="selectedFormat === -1 ? t('tools.date-converter.auto') : t('tools.date-converter.manual')"
        :options="formatOptions"
        data-test-id="date-time-converter-format-select"
      >
        <template #displayed-value>
          {{ currentFormat ? getFormatLabel(currentFormat.name) : '—' }}
        </template>
      </c-select>
    </div>

    <n-divider />

    <input-copyable
      v-for="{ name, fromDate } in formats"
      :key="name"
      :label="getFormatLabel(name)"
      :label-width="styleStore.isSmallScreen ? 'auto' : '170px'"
      :label-position="styleStore.isSmallScreen ? 'top' : 'left'"
      :label-align="styleStore.isSmallScreen ? 'left' : 'right'"
      :value="formatDateUsingFormatter(fromDate, normalizedDate)"
      :placeholder="validation.isValid && name === 'Mongo ObjectID' ? t('tools.date-converter.outOfRange') : t('tools.date-converter.invalidDate')"
      :test-id="name"
      readonly
      mt-2
    />
  </div>
</template>

<style scoped>
.date-entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 210px;
  gap: 12px;
}

@media (max-width: 640px) {
  .date-entry { grid-template-columns: minmax(0, 1fr); }
}
</style>
