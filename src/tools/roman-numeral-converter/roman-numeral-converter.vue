<script setup lang="ts">
import { convertIntegerInput, romanToArabic } from './roman-numeral-converter.service';

const { t } = useI18n();
const numeral = ref('42');
const roman = ref('XLII');
const outputRoman = computed(() => convertIntegerInput(numeral.value));
const outputNumeral = computed(() => String(romanToArabic(roman.value) ?? ''));
</script>

<template>
  <div>
    <c-card>
      <c-input-text
        v-model:value="numeral" :label="t('tools.roman-numeral-converter.arabicToRomanTitle')"
        placeholder="1994" raw-text clearable
      />
      <p v-if="numeral.trim() && !outputRoman" role="status">
        {{ t('tools.roman-numeral-converter.arabicRangeError') }}
      </p>
      <input-copyable
        readonly mt-3 :value="outputRoman" :copy-disabled="!outputRoman" placeholder="—"
        :label="t('tools.roman-numeral-converter.roman')"
      />
    </c-card>
    <c-card mt-4>
      <c-input-text
        v-model:value="roman" :label="t('tools.roman-numeral-converter.romanToArabicTitle')"
        placeholder="MCMXCIV" raw-text clearable
      />
      <p v-if="roman.trim() && !outputNumeral" role="status">
        {{ t('tools.roman-numeral-converter.invalidRomanError') }}
      </p>
      <input-copyable
        readonly mt-3 :value="outputNumeral" :copy-disabled="!outputNumeral" placeholder="—"
        :label="t('tools.roman-numeral-converter.arabic')"
      />
    </c-card>
  </div>
</template>
