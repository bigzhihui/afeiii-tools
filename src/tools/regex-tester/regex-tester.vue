<script setup lang="ts">
import { useRoute } from 'vue-router';
import RandExp from 'randexp';
import { render } from '@regexper/render';
import type { ShadowRootExpose } from 'vue-shadow-dom';
import { matchRegex, numberedPattern } from './regex-tester.service';
import { useValidation } from '@/composable/validation';
import { isNotThrowing } from '@/utils/boolean';

const { t, locale } = useI18n();

// Read old shared links, but keep new edits out of URLs and request logs.
const initial = useRoute().query.regex;
const regex = useStorage('regex-tester:regex', '');
if (typeof initial === 'string') {
  regex.value = initial;
}
const text = ref('');
const global = ref(true);
const ignoreCase = ref(false);
const multiline = ref(false);
const dotAll = ref(true);
const unicodeMode = ref('u');
const visualizerSVG = ref<ShadowRootExpose>();
const flags = computed(() => [
  'd', global.value && 'g', ignoreCase.value && 'i', multiline.value && 'm', dotAll.value && 's', unicodeMode.value,
].filter(Boolean).join(''));

const regexValidation = useValidation<string>({
  source: regex,
  watch: [flags, locale],
  rules: computed(() => [{
    message: t('tools.regex-tester.invalidRegex'),
    validator: (value: string) => isNotThrowing(() => new RegExp(value, flags.value)),
  }]),
});

const maxRows = 500;
const results = computed(() => regexValidation.isValid ? matchRegex(regex.value, text.value, flags.value, maxRows + 1) : []);

const diagramPattern = computed(() => numberedPattern(regex.value));
const diagramFailed = ref(false);
const sample = computed(() => {
  if (!regex.value || !regexValidation.isValid) {
    return '';
  }
  try {
    const randexp = new RandExp(new RegExp(diagramPattern.value));
    const value = randexp.gen();
    return new RegExp(regex.value, flags.value).test(value) ? value : '';
  }
  catch (_) {
    return '';
  }
});

watchEffect(
  async (onCleanup) => {
    const regexValue = regexValidation.isValid ? diagramPattern.value : '';
    diagramFailed.value = false;
    let active = true;
    onCleanup(() => {
      active = false;
    });
    // shadow root is required:
    // @regexper/render append a <defs><style> that broke svg transparency of icons in the whole site
    const visualizer = visualizerSVG.value?.shadow_root;
    if (visualizer) {
      while (visualizer.lastChild) {
        visualizer.removeChild(visualizer.lastChild);
      }
      if (!regexValue) {
        return;
      }
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      try {
        await render(regexValue, svg);
      }
      catch {
        if (active) {
          diagramFailed.value = true;
        }
        return;
      }
      if (active) {
        visualizer.appendChild(svg);
      }
    }
  },
);
</script>

<template>
  <div max-w-600px min-w-0>
    <c-card :title="$t('tools.regex-tester.sections.regex')" mb-1>
      <c-input-text
        v-model:value="regex"
        :label="$t('tools.regex-tester.regexLabel')"
        :placeholder="$t('tools.regex-tester.regexPlaceholder')"
        raw-text
        multiline
        rows="3"
        :validation="regexValidation"
      />
      <router-link target="_blank" to="/regex-memo" mb-1 mt-1>
        {{ $t('tools.regex-tester.cheatsheetLink') }}
      </router-link>
      <n-space>
        <n-checkbox v-model:checked="global">
          <span :title="$t('tools.regex-tester.flags.globalTitle')">{{ $t('tools.regex-tester.flags.global') }}</span>
        </n-checkbox>
        <n-checkbox v-model:checked="ignoreCase">
          <span :title="$t('tools.regex-tester.flags.ignoreCaseTitle')">{{ $t('tools.regex-tester.flags.ignoreCase') }}</span>
        </n-checkbox>
        <n-checkbox v-model:checked="multiline">
          <span :title="$t('tools.regex-tester.flags.multilineTitle')">{{ $t('tools.regex-tester.flags.multiline') }}</span>
        </n-checkbox>
        <n-checkbox v-model:checked="dotAll">
          <span :title="$t('tools.regex-tester.flags.dotAllTitle')">{{ $t('tools.regex-tester.flags.dotAll') }}</span>
        </n-checkbox>
        <n-checkbox :checked="unicodeMode === 'u'" @update:checked="unicodeMode = $event ? 'u' : ''">
          <span :title="$t('tools.regex-tester.flags.unicodeTitle')">{{ $t('tools.regex-tester.flags.unicode') }}</span>
        </n-checkbox>
        <n-checkbox :checked="unicodeMode === 'v'" @update:checked="unicodeMode = $event ? 'v' : ''">
          <span :title="$t('tools.regex-tester.flags.unicodeSetsTitle')">{{ $t('tools.regex-tester.flags.unicodeSets') }}</span>
        </n-checkbox>
      </n-space>

      <n-divider />

      <c-input-text
        v-model:value="text"
        :label="$t('tools.regex-tester.textLabel')"
        :placeholder="$t('tools.regex-tester.textPlaceholder')"
        raw-text
        multiline
        rows="5"
      />
    </c-card>

    <c-card :title="$t('tools.regex-tester.sections.matches')" mb-1 mt-3>
      <p v-if="results.length > maxRows">
        {{ t('tools.regex-tester.limited', { count: maxRows }) }}
      </p>
      <div v-if="results.length" class="matches">
        <n-table>
          <thead>
            <tr>
              <th scope="col">
                {{ $t('tools.regex-tester.table.index') }}
              </th>
              <th scope="col">
                {{ $t('tools.regex-tester.table.value') }}
              </th>
              <th scope="col">
                {{ $t('tools.regex-tester.table.captures') }}
              </th>
              <th scope="col">
                {{ $t('tools.regex-tester.table.groups') }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="match of results.slice(0, maxRows)" :key="match.index">
              <td>{{ match.index }}</td>
              <td>{{ match.value || t('tools.regex-tester.emptyMatch') }}</td>
              <td>
                <ul>
                  <li v-for="capture in match.captures" :key="capture.name">
                    "{{ capture.name }}" = {{ capture.value }} [{{ capture.start }} - {{ capture.end }}]
                  </li>
                </ul>
              </td>
              <td>
                <ul>
                  <li v-for="group in match.groups" :key="group.name">
                    "{{ group.name }}" = {{ group.value }} [{{ group.start }} - {{ group.end }}]
                  </li>
                </ul>
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
      <c-alert v-else-if="regexValidation.isValid && text && regex">
        {{ $t('tools.regex-tester.noMatch') }}
      </c-alert>
    </c-card>

    <c-card :title="$t('tools.regex-tester.sections.sample')" mt-3>
      <pre style="white-space: pre-wrap; word-break: break-all;">{{ sample || t('tools.regex-tester.noSample') }}</pre>
    </c-card>

    <c-card :title="$t('tools.regex-tester.sections.diagram')" style="overflow-x: auto;" mt-3>
      <p v-if="diagramFailed">
        {{ t('tools.regex-tester.noDiagram') }}
      </p>
      <p v-else-if="regexValidation.isValid && regex !== diagramPattern">
        {{ t('tools.regex-tester.numberedDiagram') }}
      </p>
      <shadow-root ref="visualizerSVG">
&#xa0;
      </shadow-root>
    </c-card>
  </div>
</template>

<style scoped>
.matches { overflow-x: auto; }
.matches table { min-width: 490px; }
.matches td { white-space: pre-wrap; overflow-wrap: anywhere; }
.matches ul { padding: 0; margin: 0; list-style: none; }
</style>
