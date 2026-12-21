<script setup lang="ts">
import { getPasswordCrackTimeEstimation } from './password-strength-analyser.service';

const { t, locale } = useI18n();

const password = ref('');
const crackTimeEstimation = computed(() => getPasswordCrackTimeEstimation({ password: password.value, chinese: locale.value.startsWith('zh') }));

const details = computed(() => [
  {
    label: t('tools.password-strength-analyser.entropy'),
    value: Math.round(crackTimeEstimation.value.entropy * 100) / 100,
  },
  {
    label: t('tools.password-strength-analyser.charset'),
    value: crackTimeEstimation.value.charsetLength,
  },
  {
    label: t('tools.password-strength-analyser.score'),
    value: `${Math.round(crackTimeEstimation.value.score * 100)} / 100`,
  },
]);
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-3>
    <c-input-text
      v-model:value="password"
      type="password"
      :placeholder="t('tools.password-strength-analyser.inputPlaceholder')"
      clearable
      :label="t('tools.password-strength-analyser.label')" autocomplete="new-password"
      raw-text
      test-id="password-input"
    />

    <p v-if="password" data-test-id="length">
      {{ t('tools.password-strength-analyser.length') }} {{ crackTimeEstimation.passwordLength }}
    </p>
    <p v-if="password && !crackTimeEstimation.supported" role="status">
      {{ t('tools.password-strength-analyser.unsupported') }}
    </p>
    <c-card v-if="crackTimeEstimation.supported" text-center>
      <div op-60>
        {{ t('tools.password-strength-analyser.crackDuration') }}
      </div>
      <div style="overflow-wrap: anywhere" text-2xl data-test-id="crack-duration">
        {{ crackTimeEstimation.crackDurationFormatted }}
      </div>
    </c-card>
    <c-card v-if="crackTimeEstimation.supported">
      <div v-for="({ label, value }) of details" :key="label" flex gap-3>
        <div flex-1 text-right op-60>
          {{ label }}
        </div>
        <div flex-1 text-left>
          {{ value }}
        </div>
      </div>
    </c-card>
    <div op-70>
      <span font-bold>{{ t('tools.password-strength-analyser.noteTitle') }} </span>
      {{ t('tools.password-strength-analyser.noteText') }}
    </div>
  </div>
</template>
