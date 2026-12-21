<script setup lang="ts">
import { generationCount } from '@/utils/generation-count';

const props = defineProps<{ value: string; max: number; label: string }>();
const emit = defineEmits<{ (event: 'update:value', value: string): void }>();
const count = computed(() => generationCount(props.value, props.max));
</script>

<template>
  <c-input-text :value="value" :label="label" :placeholder="`1–${max}`" raw-text @update:value="emit('update:value', $event)">
    <template #suffix>
      <c-button
        v-for="step in [-1, 1]" :key="step" size="small" variant="text" circle
        :aria-label="step < 0 ? $t('common.decrease') : $t('common.increase')"
        :disabled="count + step < 1 || count + step > max"
        :aria-disabled="count + step < 1 || count + step > max"
        @click="emit('update:value', String(count + step))"
      >
        {{ step < 0 ? '−' : '+' }}
      </c-button>
    </template>
  </c-input-text>
</template>
