<script setup lang="ts">
import { type Cipher, algorithms, transformText } from './encryption.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const { copy } = useCopy({ text: () => t('common.copied') });
function newForm() {
  return { input: '', password: '', algorithm: 'AES' as Cipher, result: '', failed: false };
}
const forms = reactive({ encrypt: newForm(), decrypt: newForm() });

for (const form of Object.values(forms)) {
  watch(() => [form.input, form.password, form.algorithm], () => {
    form.result = '';
    form.failed = false;
  });
}

function run(mode: keyof typeof forms) {
  const form = forms[mode];
  try {
    form.result = transformText(mode === 'decrypt', form.input, form.password, form.algorithm);
  }
  catch {
    form.result = '';
  }
  form.failed = !form.result;
}

function clear() {
  Object.assign(forms.encrypt, newForm());
  Object.assign(forms.decrypt, newForm());
}
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-3>
    <div flex flex-wrap items-center justify-between gap-2>
      <span>{{ t('tools.encryption.note') }}</span>
      <c-button data-test-id="clear" @click="clear">
        {{ t('common.clear') }}
      </c-button>
    </div>
    <c-card v-for="(form, mode) in forms" :key="mode" :title="t(`tools.encryption.${mode}Title`)">
      <div flex flex-col gap-3>
        <c-input-text
          v-model:value="form.input" :test-id="`${mode}-input`" raw-text multiline rows="3" monospace
          :label="mode === 'encrypt' ? t('tools.encryption.yourText') : t('tools.encryption.encryptedText')"
          :placeholder="mode === 'encrypt' ? t('tools.encryption.textPlaceholder') : t('tools.encryption.encryptedPlaceholder')"
        />
        <div flex flex-wrap items-end gap-3>
          <c-input-text
            v-model:value="form.password" :test-id="`${mode}-password`" type="password" autocomplete="new-password" raw-text
            :label="t('tools.encryption.secretKey')" :placeholder="t('tools.encryption.passPlaceholder')" style="flex: 1 1 180px; min-width: 0"
          />
          <label>
            {{ t('tools.encryption.algorithm') }}
            <select v-model="form.algorithm" :data-test-id="`${mode}-algo`">
              <option v-for="name in algorithms" :key="name">{{ name }}</option>
            </select>
          </label>
        </div>
        <div flex flex-wrap justify-center gap-2>
          <c-button
            :data-test-id="mode" :disabled="!form.input || !form.password" :aria-disabled="!form.input || !form.password"
            @click="run(mode)"
          >
            {{ t(`tools.encryption.${mode}`) }}
          </c-button>
          <c-button v-if="form.result" :data-test-id="`${mode}-copy`" @click="copy(form.result)">
            {{ t('common.copy') }}
          </c-button>
        </div>
        <c-alert v-if="form.failed" role="alert">
          {{ mode === 'decrypt' ? t('tools.encryption.unableToDecrypt') : t('tools.encryption.unableToEncrypt') }}
        </c-alert>
        <c-input-text
          v-if="form.result" :test-id="`${mode}-output`" :value="form.result" readonly multiline raw-text rows="3" monospace
          :label="mode === 'encrypt' ? t('tools.encryption.textEncrypted') : t('tools.encryption.decryptedText')"
        />
      </div>
    </c-card>
  </div>
</template>

<style scoped>
select {
  display: block;
  margin-top: 4px;
  background: transparent;
  color: inherit;
  padding: 8px;
  border: 1px solid #8888;
  border-radius: 6px;
}
option { color: CanvasText; background: Canvas; }
</style>
