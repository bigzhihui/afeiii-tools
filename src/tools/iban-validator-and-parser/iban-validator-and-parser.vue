<script setup lang="ts">
import { extractIBAN, friendlyFormatIBAN, isQRIBAN } from 'ibantools';
import { checkIban } from './iban-validator-and-parser.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const { copy } = useCopy({ text: () => t('common.copied') });
const rawIban = ref('');
const ibanInfo = computed(() => {
  const result = checkIban(rawIban.value);
  if (!result) {
    return [];
  }
  const { valid, iban, errors } = result;
  const parsed = valid ? extractIBAN(iban) : undefined;
  const yesNo = (value: boolean) => t(value ? 'tools.iban-validator-and-parser.yes' : 'tools.iban-validator-and-parser.no');
  return [
    { key: 'isValid', value: yesNo(valid) },
    ...(errors.length ? [{ key: 'errors', value: errors.map(code => t(`tools.iban-validator-and-parser.messages.${code}`)).join(' ') }] : []),
    { key: 'isQRIBAN', value: yesNo(valid && isQRIBAN(iban)) },
    { key: 'countryCode', value: parsed?.countryCode, copyable: valid },
    { key: 'bban', value: parsed?.bban, copyable: valid },
    { key: 'friendlyFormat', value: iban && friendlyFormatIBAN(iban), copyable: valid },
  ];
});

const ibanExamples = [
  'FR7630006000011234567890189',
  'DE89370400440532013000',
  'GB29NWBK60161331926819',
];
</script>

<template>
  <div min-w-0 w-full style="overflow-wrap: anywhere">
    <c-input-text
      v-model:value="rawIban"
      :label="t('tools.iban-validator-and-parser.input')"
      :placeholder="t('tools.iban-validator-and-parser.inputPlaceholder')"
      raw-text clearable test-id="iban-input"
    />
    <c-card v-if="ibanInfo.length" mt-5>
      <dl data-test-id="iban-info" flex flex-col gap-3>
        <div v-for="item in ibanInfo" :key="item.key" class="c-key-value-list__item">
          <dt class="c-key-value-list__key" text-sm>
            {{ t(`tools.iban-validator-and-parser.${item.key}`) }}
          </dt>
          <dd class="c-key-value-list__value" m-0 font-bold>
            <c-button v-if="item.copyable && item.value" class="iban-value" variant="text" :aria-label="`${t('common.copy')} ${item.value}`" @click="copy(item.value)">
              {{ item.value }} <icon-mdi-content-copy ml-1 />
            </c-button>
            <template v-else>
              {{ item.value || t('tools.iban-validator-and-parser.na') }}
            </template>
          </dd>
        </div>
      </dl>
    </c-card>

    <c-card :title="t('tools.iban-validator-and-parser.examplesTitle')" mt-5>
      <div v-for="iban in ibanExamples" :key="iban" mb-2 flex flex-wrap items-center justify-between gap-2>
        <button type="button" class="sample" font-mono underline @click="rawIban = iban">
          {{ friendlyFormatIBAN(iban) }}
        </button>
        <c-button :aria-label="`${t('common.copy')} ${iban}`" @click="copy(iban)">
          {{ t('common.copy') }}
        </c-button>
      </div>
    </c-card>
  </div>
</template>

<style scoped>
.sample, .iban-value {
  max-width: 100%;
  height: auto;
  min-height: 32px;
  padding: 0;
  border: 0;
  text-align: left;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.sample {
  background: transparent;
  color: inherit;
  cursor: pointer;
}
</style>
