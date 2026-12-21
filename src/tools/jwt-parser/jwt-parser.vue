<script setup lang="ts">
import { decodeJwt } from './jwt-parser.service';
import { useValidation } from '@/composable/validation';
import examples from '@/tool-examples.json';
import { withDefaultOnError } from '@/utils/defaults';

const { t, te, locale } = useI18n();

const rawJwt = ref(examples['jwt-parser'][0]);
const decodedJWT = computed(() => withDefaultOnError(() => decodeJwt({ jwt: rawJwt.value }), undefined));

function algorithmLabel(value: string, fallback: string) {
  const key = `tools.jwt-parser.algorithms.${value}`;
  return te(key) ? t(key) : fallback;
}

const sections = computed(() => [
  { key: 'header', title: t('tools.jwt-parser.header') },
  { key: 'payload', title: t('tools.jwt-parser.payload') },
] as const);

const validation = useValidation<string>({
  source: rawJwt,
  watch: [locale],
  rules: computed(() => [
    {
      validator: (value: string) => !value.trim() || !!decodedJWT.value,
      message: t('tools.jwt-parser.invalidJwt'),
    },
  ]),
});
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="rawJwt"
      :label="t('tools.jwt-parser.jwtToDecode')"
      :validation="validation"
      :placeholder="t('tools.jwt-parser.jwtPlaceholder')"
      rows="5"
      multiline
      raw-text
      autofocus
      mb-3
    />

    <p class="decode-note">
      {{ t('tools.jwt-parser.decodeOnly') }}
    </p>
    <n-table v-if="decodedJWT">
      <tbody>
        <template v-for="section of sections" :key="section.key">
          <tr>
            <th colspan="2" class="table-header">
              {{ section.title }}
            </th>
          </tr>
          <tr v-for="{ claim, claimDescription, friendlyValue, invalidTime, value } in decodedJWT[section.key]" :key="claim">
            <td class="claims" style="vertical-align: top;">
              <span font-bold>
                {{ claim }}
              </span>
              <span v-if="claimDescription" ml-2 op-70>
                ({{ te(`tools.jwt-parser.claims.${claim}`) ? t(`tools.jwt-parser.claims.${claim}`) : claimDescription }})
              </span>
            </td>
            <td>
              <span class="claim-value">{{ value }}</span>
              <div v-if="invalidTime" op-70>
                {{ t('tools.jwt-parser.invalidTime') }}
              </div>
              <div v-else-if="friendlyValue" op-70>
                {{ claim === 'alg' ? algorithmLabel(value, friendlyValue) : friendlyValue }}
              </div>
            </td>
          </tr>
        </template>
      </tbody>
    </n-table>
  </c-card>
</template>

<style lang="less" scoped>
table { table-layout: fixed; }
td { overflow-wrap: anywhere; }
@media (max-width: 520px) {
  td { padding: 10px 8px; }
  .claims { width: 40%; }
}
.claim-value { white-space: pre-wrap; }
.table-header {
  text-align: center;
}
</style>
