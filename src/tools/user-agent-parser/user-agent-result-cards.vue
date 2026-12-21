<script setup lang="ts">
import type { UAParser } from 'ua-parser-js';
import type { UserAgentResultSection } from './user-agent-parser.types';

const props = defineProps<{
  userAgentInfo?: UAParser.IResult
  sections: UserAgentResultSection[]
}>();
const { userAgentInfo, sections } = toRefs(props);
</script>

<template>
  <div>
    <n-grid :x-gap="12" :y-gap="8" cols="1 s:2" responsive="screen">
      <n-gi v-for="{ heading, icon, content } in sections" :key="heading">
        <c-card h-full>
          <div flex items-center gap-3>
            <n-icon size="30" :component="icon" :depth="3" />
            <span text-lg>{{ heading }}</span>
          </div>

          <dl mb-0>
            <div v-for="{ label, getValue } in content" :key="label" mt-2 flex justify-between gap-3>
              <dt shrink-0>
                {{ label }}
              </dt>
              <dd m-0 min-w-0 text-right>
                <span-copyable v-if="getValue(userAgentInfo)" :value="getValue(userAgentInfo)" />
                <span v-else op-70>{{ $t('tools.user-agent-parser.missing') }}</span>
              </dd>
            </div>
          </dl>
        </c-card>
      </n-gi>
    </n-grid>
  </div>
</template>
