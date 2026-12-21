<script setup lang="ts">
import { image, ogSchemas, twitter, website } from './og-schemas';
import { buildMeta } from './meta-tag-generator.service';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { t } = useI18n();
const metadata = reactive<Record<string, string>>({ 'type': 'website', 'twitter:card': 'summary_large_image' });
const sections = computed(() => {
  const extra = ogSchemas[metadata.type];
  return extra ? [website, image, twitter, extra] : [website, image, twitter];
});

// Retain drafts on type changes, but only export the visible fields.
const metaTags = computed(() => buildMeta(Object.fromEntries(
  sections.value.flatMap(section => section.elements.map(({ key }) => [key, metadata[key] ?? ''])),
)));
</script>

<template>
  <div min-w-0 w-full>
    <section v-for="{ name, elements } of sections" :key="name" mb-5>
      <h3 mb-2>
        {{ t(name) }}
      </h3>
      <div grid grid-cols-1 gap-3 sm:grid-cols-2>
        <div v-for="field in elements" :key="field.key" min-w-0>
          <label v-if="field.type === 'select'">
            {{ t(field.label) }}
            <select v-model="metadata[field.key]" :data-test-id="field.key">
              <template v-for="option in field.options" :key="String(option.label)">
                <optgroup v-if="option.type === 'group'" :label="t(String(option.label))">
                  <option v-for="child in option.children" :key="String(child.value)" :value="child.value">
                    {{ t(String(child.label)) }}
                  </option>
                </optgroup>
                <option v-else :value="option.value">{{ t(String(option.label)) }}</option>
              </template>
            </select>
          </label>
          <c-input-text
            v-else v-model:value="metadata[field.key]" clearable raw-text
            :test-id="field.key" :multiline="field.type === 'input-multiple'" rows="3"
            :label="t(field.label) + (field.type === 'input-multiple' ? t('tools.og-meta-generator.perLine') : '')"
            :placeholder="t(field.placeholder)"
          />
        </div>
      </div>
    </section>
    <h3>{{ t('tools.og-meta-generator.yourMetaTags') }}</h3>
    <TextareaCopyable :value="metaTags" language="html" />
  </div>
</template>

<style scoped>
select {
  display: block;
  width: 100%;
  height: 36px;
  border: 1px solid #8886;
  border-radius: 4px;
  background: transparent;
  font: inherit;
  color: inherit;
}
option, optgroup {
  background: Canvas;
  color: CanvasText;
}
</style>
