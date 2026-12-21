<script setup lang="ts">
import type { Netmask } from 'netmask';
import { useStorage } from '@vueuse/core';
import { ArrowLeft, ArrowRight } from '@vicons/tabler';
import { canMove, getIPClass, hostCount, parseSubnet } from './ipv4-subnet-calculator.models';
import SpanCopyable from '@/components/SpanCopyable.vue';

const { t } = useI18n();

const ip = useStorage('ipv4-subnet-calculator:ip', '192.168.0.1/24');

const networkInfo = computed(() => parseSubnet(ip.value));

const sections = computed<{
  label: string
  getValue: (blocks: Netmask) => string | undefined
  undefinedFallback?: string
}[]>(() => [
      {
        label: t('tools.ipv4-subnet-calculator.sections.netmask'),
        getValue: block => block.toString(),
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.networkAddress'),
        getValue: ({ base }) => base,
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.networkMask'),
        getValue: ({ mask }) => mask,
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.networkMaskBinary'),
        getValue: ({ bitmask }) => ('1'.repeat(bitmask) + '0'.repeat(32 - bitmask)).match(/.{8}/g)?.join('.') ?? '',
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.cidrNotation'),
        getValue: ({ bitmask }) => `/${bitmask}`,
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.wildcardMask'),
        getValue: ({ hostmask }) => hostmask,
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.networkSize'),
        getValue: ({ size }) => String(size),
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.hostCount'),
        getValue: block => String(hostCount(block)),
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.firstAddress'),
        getValue: ({ first }) => first,
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.lastAddress'),
        getValue: ({ last }) => last,
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.broadcastAddress'),
        getValue: ({ broadcast }) => broadcast,
        undefinedFallback: t('tools.ipv4-subnet-calculator.sections.noBroadcastFallback'),
      },
      {
        label: t('tools.ipv4-subnet-calculator.sections.ipClass'),
        getValue: ({ base: ip }) => getIPClass({ ip }),
        undefinedFallback: t('tools.ipv4-subnet-calculator.sections.unknownClassFallback'),
      },
    ]);

function switchToBlock(direction: -1 | 1) {
  const block = networkInfo.value;
  if (block && canMove(block, direction)) {
    ip.value = block.next(direction).toString();
  }
}
</script>

<template>
  <div>
    <c-input-text
      v-model:value="ip"
      :label="$t('tools.ipv4-subnet-calculator.inputLabel')"
      :placeholder="$t('tools.ipv4-subnet-calculator.inputPlaceholder')"
      raw-text
      clearable
      test-id="subnet"
      mb-4
    />

    <n-alert v-if="ip.trim() && !networkInfo" type="error">
      {{ t('tools.ipv4-subnet-calculator.invalidAddress') }}
    </n-alert>
    <div v-if="networkInfo">
      <n-table class="subnet-table">
        <tbody>
          <tr v-for="{ getValue, label, undefinedFallback } in sections" :key="label">
            <td font-bold>
              {{ label }}
            </td>
            <td>
              <SpanCopyable v-if="getValue(networkInfo)" :value="getValue(networkInfo)" />
              <span v-else op-70>
                {{ undefinedFallback }}
              </span>
            </td>
          </tr>
        </tbody>
      </n-table>

      <div mt-3 flex flex-wrap items-center justify-between gap-2>
        <c-button :disabled="!canMove(networkInfo, -1)" :aria-disabled="!canMove(networkInfo, -1)" @click="switchToBlock(-1)">
          <n-icon :component="ArrowLeft" />
          {{ $t('tools.ipv4-subnet-calculator.previousBlock') }}
        </c-button>
        <c-button :disabled="!canMove(networkInfo, 1)" :aria-disabled="!canMove(networkInfo, 1)" @click="switchToBlock(1)">
          {{ $t('tools.ipv4-subnet-calculator.nextBlock') }}
          <n-icon :component="ArrowRight" />
        </c-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.subnet-table {
  table-layout: fixed;
  overflow-wrap: anywhere;
}

.subnet-table td:first-child {
  width: 40%;
}
</style>
