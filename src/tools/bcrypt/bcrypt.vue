<script setup lang="ts">
import type { Job, Result } from './bcrypt.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const { copy } = useCopy({ text: () => t('common.copied') });
const input = ref('');
const cost = ref(10);
const candidate = ref('');
const hash = ref('');
const byteLength = (value: string) => new TextEncoder().encode(value).length;

function useCalculation(job: () => Job) {
  const busy = ref(false);
  const result = shallowRef<Result>();
  let worker: Worker | undefined;

  function reset() {
    worker?.terminate();
    worker = undefined;
    busy.value = false;
    result.value = undefined;
  }

  function run() {
    if (busy.value) {
      return;
    }
    result.value = undefined;
    busy.value = true;
    try {
      const current = new Worker(new URL('./bcrypt.worker.ts', import.meta.url), { type: 'module' });
      worker = current;
      const finish = (value: Result) => {
        if (worker === current) {
          reset();
          result.value = value;
        }
      };
      current.onmessage = ({ data }: MessageEvent<Result>) => finish(data);
      current.onerror = (event) => {
        event.preventDefault();
        finish({ error: 'failed' });
      };
      current.postMessage(job());
    }
    catch {
      reset();
      result.value = { error: 'failed' };
    }
  }
  watch(job, reset, { flush: 'sync' });
  onBeforeUnmount(reset);
  return { busy, result, run, reset };
}

const generator = useCalculation(() => ({ text: input.value, cost: cost.value }));
const verifier = useCalculation(() => ({ text: candidate.value, hash: hash.value }));
const generated = computed(() => {
  const value = generator.result.value;
  return value && 'hash' in value ? value.hash : '';
});
const comparison = verifier.result;
const cannotGenerate = computed(() => generator.busy.value || !input.value || byteLength(input.value) > 72);
const cannotCompare = computed(() => verifier.busy.value || !candidate.value || !hash.value.trim() || byteLength(candidate.value) > 72);

function useResult() {
  verifier.reset();
  candidate.value = input.value;
  hash.value = generated.value;
}

function clear() {
  generator.reset();
  verifier.reset();
  input.value = '';
  cost.value = 10;
  candidate.value = '';
  hash.value = '';
}
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-3>
    <div flex flex-wrap items-center justify-between gap-2>
      <span>{{ t('tools.bcrypt.notice') }}</span>
      <c-button data-test-id="clear" @click="clear">
        {{ t('common.clear') }}
      </c-button>
    </div>
    <c-card :title="t('tools.bcrypt.hashTitle')">
      <c-input-text
        v-model:value="input" type="password" test-id="text" raw-text autocomplete="new-password"
        :placeholder="t('tools.bcrypt.inputPlaceholder')" :label="t('tools.bcrypt.yourString')"
      />
      <p data-test-id="text-bytes">
        {{ t('tools.bcrypt.bytes', { count: byteLength(input) }) }}
      </p>
      <c-alert v-if="byteLength(input) > 72" role="alert">
        {{ t('tools.bcrypt.tooLong') }}
      </c-alert>
      <div my-3 flex flex-wrap items-center gap-3>
        <label>
          {{ t('tools.bcrypt.cost') }}
          <select v-model.number="cost" data-test-id="cost">
            <option v-for="n in [10, 11, 12, 13, 14]" :key="n" :value="n">{{ n }}</option>
          </select>
        </label>
        <c-button type="primary" data-test-id="generate" :disabled="cannotGenerate" :aria-disabled="cannotGenerate" @click="generator.run">
          {{ generator.busy.value ? t('tools.bcrypt.busy') : t('tools.bcrypt.generate') }}
        </c-button>
      </div>
      <c-alert v-if="generator.result.value && 'error' in generator.result.value" role="alert">
        {{ t(`tools.bcrypt.${generator.result.value.error}`) }}
      </c-alert>
      <template v-if="generated">
        <c-input-text :value="generated" rows="2" raw-text readonly autosize multiline monospace test-id="result" :label="t('tools.bcrypt.result')" />
        <div mt-3 flex flex-wrap gap-2>
          <c-button data-test-id="copy" @click="copy(generated)">
            {{ t('tools.bcrypt.copyHash') }}
          </c-button>
          <c-button data-test-id="transfer" @click="useResult">
            {{ t('tools.bcrypt.transfer') }}
          </c-button>
        </div>
      </template>
    </c-card>
    <c-card :title="t('tools.bcrypt.compareTitle')">
      <c-input-text
        v-model:value="candidate" type="password" test-id="candidate" autocomplete="new-password" raw-text
        :label="t('tools.bcrypt.compareString')" :placeholder="t('tools.bcrypt.inputPlaceholder')"
      />
      <p data-test-id="candidate-bytes">
        {{ t('tools.bcrypt.bytes', { count: byteLength(candidate) }) }}
      </p>
      <c-input-text
        v-model:value="hash" raw-text multiline monospace rows="3" test-id="hash"
        :label="t('tools.bcrypt.compareHash')" :placeholder="t('tools.bcrypt.hashPlaceholder')"
      />
      <c-button my-3 data-test-id="compare" :disabled="cannotCompare" :aria-disabled="cannotCompare" @click="verifier.run">
        {{ verifier.busy.value ? t('tools.bcrypt.busy') : t('tools.bcrypt.compare') }}
      </c-button>
      <c-alert v-if="byteLength(candidate) > 72" role="alert">
        {{ t('tools.bcrypt.tooLong') }}
      </c-alert>
      <c-alert v-else-if="comparison && 'error' in comparison" role="alert">
        {{ t(`tools.bcrypt.${comparison.error}`) }}
      </c-alert>
      <p v-else-if="comparison && 'match' in comparison" role="status" data-test-id="match" font-bold>
        {{ comparison.match ? t('tools.bcrypt.yes') : t('tools.bcrypt.no') }}
      </p>
    </c-card>
  </div>
</template>

<style scoped>
select {
  margin-left: 6px;
  background: transparent;
  color: inherit;
  padding: 8px;
  border: 1px solid #8888;
  border-radius: 6px;
}
option { color: CanvasText; background: Canvas; }
p { margin: 6px 0; }
</style>
