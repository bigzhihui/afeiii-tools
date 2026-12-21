<script setup lang="ts">
import { generateKeyPair, keySizes } from './rsa-key-pair-generator.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const { copy } = useCopy({ text: () => t('common.copied') });
const bits = ref(keySizes[0]);
const keys = shallowRef<Awaited<ReturnType<typeof generateKeyPair>>>();
const busy = ref(false);
const failed = ref(false);
const visible = ref(false);

function clear() {
  keys.value = undefined;
  visible.value = false;
  failed.value = false;
}

async function generate() {
  if (busy.value) {
    return;
  }
  clear();
  busy.value = true;
  try {
    keys.value = await generateKeyPair({ bits: bits.value });
  }
  catch {
    failed.value = true;
  }
  finally {
    busy.value = false;
  }
}
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-3>
    <p>{{ t('tools.rsa-key-pair-generator.warning') }}</p>
    <div flex flex-wrap items-center justify-center gap-3>
      <label>
        {{ t('tools.rsa-key-pair-generator.bits') }}
        <select v-model.number="bits" :disabled="busy" data-test-id="bits" @change="clear">
          <option v-for="n in keySizes" :key="n" :value="n">{{ n }}</option>
        </select>
      </label>
      <c-button data-test-id="generate" :disabled="busy" :aria-disabled="busy" @click="generate">
        {{ busy ? t('tools.rsa-key-pair-generator.pending') : t('tools.rsa-key-pair-generator.refreshKeyPair') }}
      </c-button>
      <c-button v-if="keys" data-test-id="clear" @click="clear">
        {{ t('common.clear') }}
      </c-button>
    </div>
    <c-alert v-if="failed" role="alert">
      {{ t('tools.rsa-key-pair-generator.failed') }}
    </c-alert>
    <template v-if="keys">
      <c-input-text :value="keys.publicKeyPem" :label="t('tools.rsa-key-pair-generator.publicKey')" test-id="public" multiline monospace readonly rows="6" raw-text />
      <div flex flex-wrap justify-center gap-2>
        <c-button data-test-id="copy-public" @click="copy(keys.publicKeyPem)">
          {{ t('tools.rsa-key-pair-generator.copyPublic') }}
        </c-button>
        <c-button data-test-id="toggle" :aria-expanded="visible" @click="visible = !visible">
          {{ visible ? t('tools.rsa-key-pair-generator.hide') : t('tools.rsa-key-pair-generator.show') }}
        </c-button>
      </div>
      <template v-if="visible">
        <c-input-text :value="keys.privateKeyPem" :label="t('tools.rsa-key-pair-generator.privateKey')" test-id="private" multiline monospace readonly rows="8" raw-text />
        <div flex justify-center>
          <c-button data-test-id="copy-private" @click="copy(keys.privateKeyPem)">
            {{ t('tools.rsa-key-pair-generator.copyPrivate') }}
          </c-button>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
select {
  margin-left: 5px;
  background: transparent;
  color: inherit;
  padding: 8px;
  border: 1px solid #8888;
  border-radius: 6px;
}
option { color: CanvasText; background: Canvas; }
</style>
