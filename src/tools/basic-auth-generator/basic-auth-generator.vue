<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useCopy } from '@/composable/copy';
import { textToBase64 } from '@/utils/base64';

const { t } = useI18n();

const username = ref('');
const password = ref('');
const error = computed(() => {
  if (username.value.includes(':')) {
    return t('tools.basic-auth-generator.colon');
  }
  if ([...username.value, ...password.value].some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)) {
    return t('tools.basic-auth-generator.control');
  }
  return '';
});
const header = computed(() => {
  if (error.value || (!username.value && !password.value)) {
    return '';
  }
  return `Authorization: Basic ${textToBase64(`${username.value}:${password.value}`)}`;
});
const { copy } = useCopy({ source: header, text: () => t('common.copied') });

function clear() {
  username.value = '';
  password.value = '';
}
</script>

<template>
  <div min-w-0 w-full>
    <p mb-3>
      {{ t('tools.basic-auth-generator.warning') }}
    </p>
    <c-input-text
      v-model:value="username" test-id="username"
      :label="t('tools.basic-auth-generator.username')"
      :placeholder="t('tools.basic-auth-generator.usernamePlaceholder')"
      clearable
      raw-text
      mb-5
    />
    <c-input-text
      v-model:value="password" test-id="password"
      :label="t('tools.basic-auth-generator.password')"
      :placeholder="t('tools.basic-auth-generator.passwordPlaceholder')"
      clearable
      raw-text
      mb-2
      type="password"
    />

    <c-alert v-if="error" role="alert">
      {{ error }}
    </c-alert>
    <c-card v-if="header" :title="t('tools.basic-auth-generator.authHeader')">
      <code data-test-id="header" style="overflow-wrap: anywhere">{{ header }}</code>
    </c-card>
    <div mt-5 flex flex-wrap justify-center gap-2>
      <c-button v-if="header" data-test-id="copy" @click="copy()">
        {{ t('tools.basic-auth-generator.copyHeader') }}
      </c-button>
      <c-button data-test-id="clear" @click="clear">
        {{ t('common.clear') }}
      </c-button>
    </div>
  </div>
</template>
