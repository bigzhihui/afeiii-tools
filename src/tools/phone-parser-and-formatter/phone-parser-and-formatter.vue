<script setup lang="ts">
import { getCountries, getCountryCallingCode } from 'libphonenumber-js/max';
import { getDefaultCountryCode, parsePhone } from './phone-parser-and-formatter.models';

const { t, locale } = useI18n();
const rawPhone = ref('');
const defaultCountryCode = ref(getDefaultCountryCode(navigator.language));
const names = computed(() => typeof Intl.DisplayNames === 'function'
  ? new Intl.DisplayNames([locale.value], { type: 'region' })
  : undefined);
const countriesOptions = computed(() => getCountries().map(code => ({
  label: `${names.value?.of(code) ?? code} (${code} +${getCountryCallingCode(code)})`,
  value: code,
})));
const parsed = computed(() => parsePhone(rawPhone.value, defaultCountryCode.value));
const valid = computed(() => parsed.value?.isValid());
const parsedDetails = computed(() => {
  const phone = parsed.value;
  if (!phone) {
    return [];
  }

  const type = phone.getType();
  const answer = (flag: boolean) => flag ? t('tools.phone-parser-and-formatter.yes') : t('tools.phone-parser-and-formatter.no');
  const details = [
    { label: 'country', value: phone.country },
    { label: 'countryName', value: phone.country && names.value?.of(phone.country) },
    { label: 'callingCode', value: `+${phone.countryCallingCode}` },
    { label: 'isPossible', value: answer(phone.isPossible()) },
    { label: 'isValid', value: answer(!!valid.value) },
  ];
  if (valid.value) {
    details.push(
      { label: 'type', value: type && t(`tools.phone-parser-and-formatter.types.${type}`) },
      { label: 'internationalFormat', value: phone.formatInternational() },
      { label: 'nationalFormat', value: phone.formatNational() },
      { label: 'e164Format', value: phone.format('E.164') },
      { label: 'rfc3966Format', value: phone.format('RFC3966') },
    );
  }
  return details;
});
</script>

<template>
  <div>
    <div mb-1>
      {{ t('tools.phone-parser-and-formatter.defaultCountryCode') }}
    </div>
    <n-select
      v-model:value="defaultCountryCode" filterable :options="countriesOptions" mb-4
      :input-props="{ 'aria-label': t('tools.phone-parser-and-formatter.defaultCountryCode') }"
      :placeholder="t('tools.phone-parser-and-formatter.search')"
    />
    <c-input-text
      v-model:value="rawPhone" raw-text clearable
      :placeholder="t('tools.phone-parser-and-formatter.phonePlaceholder')"
      :label="t('tools.phone-parser-and-formatter.phoneLabel')" mb-4
    />
    <p v-if="rawPhone.trim() && !valid" role="status">
      {{ t('tools.phone-parser-and-formatter.invalidPhone') }}
    </p>
    <n-table v-if="parsed" style="table-layout: fixed; overflow-wrap: anywhere">
      <tbody>
        <tr v-for="{ label, value } in parsedDetails" :key="label">
          <td font-bold>
            {{ t(`tools.phone-parser-and-formatter.${label}`) }}
          </td>
          <td>
            <span-copyable v-if="value" :value="value" />
            <span v-else op-70>{{ t('tools.phone-parser-and-formatter.unknown') }}</span>
          </td>
        </tr>
      </tbody>
    </n-table>
  </div>
</template>
