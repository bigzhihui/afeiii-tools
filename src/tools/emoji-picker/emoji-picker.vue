<script setup lang="ts">
import emojiUnicodeData from 'unicode-emoji-json';
import emojiKeywords from 'emojilib';
import _ from 'lodash';
import { emojiCodes, normalizeQuery } from './emoji-picker.service';
import { useFuzzySearch } from '@/composable/fuzzySearch';

const { t } = useI18n();
const aliases: Record<string, string> = {
  '👩‍💻': '女程序员',
  '👨‍💻': '男程序员',
  '💻': '电脑',
  '🙂': '微笑',
  '😄': '开心微笑',
  '😀': '笑脸',
  '😂': '笑哭',
  '❤️': '红心爱心',
  '👍': '点赞',
  '🚀': '火箭',
  '🎉': '庆祝',
  '🔥': '火焰',
  '✅': '对勾',
  '❌': '叉号',
  '🐛': '虫子',
};
const emojis = _.map(emojiUnicodeData, (info, emoji) => ({
  ...info,
  emoji,
  title: _.capitalize(info.name),
  alias: aliases[emoji] ?? '',
  keywords: emojiKeywords[emoji as keyof typeof emojiKeywords],
  ...emojiCodes(emoji),
}));
const groups = _.groupBy(emojis, 'group');
const search = ref('');
const query = computed(() => normalizeQuery(search.value));
const { searchResult } = useFuzzySearch({
  search: query,
  data: emojis,
  options: { keys: ['group', { name: 'name', weight: 3 }, 'keywords'], threshold: 0.3 },
});
const results = computed(() => {
  const q = query.value;
  if (q.startsWith('0x') || q.startsWith('\\u')) {
    return emojis.filter(item => item.codePoints === q || item.unicode === q);
  }
  const exact = emojis.filter(item => item.emoji === q || item.alias.includes(q) || item.emoji.replace(/\uFE0F/g, '') === q);
  return exact.length ? exact : searchResult.value;
});
const expanded = ref<Record<string, boolean>>({});
const limit = ref(48);
watch(query, () => {
  limit.value = 48;
});
</script>

<template>
  <div>
    <c-input-text
      v-model:value="search" :label="t('tools.emoji-picker.searchLabel')" test-id="query"
      :placeholder="t('tools.emoji-picker.searchPlaceholder')" clearable raw-text
    />
    <p>{{ t('tools.emoji-picker.hint') }}</p>
    <template v-if="query">
      <h3 role="status">
        {{ results.length ? t('tools.emoji-picker.searchResult') : t('tools.emoji-picker.noResults') }}
      </h3>
      <emoji-grid :emoji-infos="results.slice(0, limit)" />
      <c-button v-if="results.length > limit" mt-3 @click="limit += 48">
        {{ t('tools.emoji-picker.more') }}
      </c-button>
    </template>
    <template v-else>
      <section v-for="(items, group) in groups" :key="group">
        <h3>{{ t(`tools.emoji-picker.groups.${_.camelCase(String(group))}`) }}</h3>
        <emoji-grid :emoji-infos="expanded[group] ? items : items.slice(0, 12)" />
        <c-button v-if="items.length > 12" mt-2 :aria-expanded="!!expanded[group]" @click="expanded[group] = !expanded[group]">
          {{ expanded[group] ? t('tools.emoji-picker.less') : t('tools.emoji-picker.more') }}
        </c-button>
      </section>
    </template>
  </div>
</template>
