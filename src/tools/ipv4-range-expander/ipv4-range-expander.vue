<script setup lang="ts">
import { Exchange } from '@vicons/tabler';
import { isValidIpv4 } from '../ipv4-address-converter/ipv4-address-converter.service';
import { calculateCidr } from './ipv4-range-expander.service';
import ResultRow from './result-row.vue';

const { t, locale } = useI18n();
const rawStartAddress = useStorage('ipv4-range-expander:startAddress', '192.168.1.1');
const rawEndAddress = useStorage('ipv4-range-expander:endAddress', '192.168.6.255');
const startValid = computed(() => isValidIpv4({ ip: rawStartAddress.value }));
const endValid = computed(() => isValidIpv4({ ip: rawEndAddress.value }));
const result = computed(() => calculateCidr({ startIp: rawStartAddress.value, endIp: rawEndAddress.value }));

function onSwitchStartEndClicked() {
  const tmpStart = rawStartAddress.value;
  rawStartAddress.value = rawEndAddress.value;
  rawEndAddress.value = tmpStart;
}
</script>

<template>
  <div>
    <div grid grid-cols-1 mb-4 gap-4 sm:grid-cols-2>
      <c-input-text
        v-model:value="rawStartAddress"
        :label="t('tools.ipv4-range-expander.startAddress')"
        :placeholder="t('tools.ipv4-range-expander.startAddressPlaceholder')"
        raw-text
        clearable
      />
      <c-input-text
        v-model:value="rawEndAddress"
        :label="t('tools.ipv4-range-expander.endAddress')"
        :placeholder="t('tools.ipv4-range-expander.endAddressPlaceholder')"
        raw-text
        clearable
      />
    </div>

    <template v-if="result">
      <n-table data-test-id="result" class="range-table">
        <thead>
          <tr>
            <th scope="col" />
            <th scope="col">
              {{ t('tools.ipv4-range-expander.table.oldValue') }}
            </th>
            <th scope="col">
              {{ t('tools.ipv4-range-expander.table.newValue') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <ResultRow
            :label="t('tools.ipv4-range-expander.table.startAddress')"
            test-id="start-address"
            :old-value="rawStartAddress.trim()"
            :new-value="result.newStart"
          />
          <ResultRow
            :label="t('tools.ipv4-range-expander.table.endAddress')"
            test-id="end-address"
            :old-value="rawEndAddress.trim()"
            :new-value="result.newEnd"
          />
          <ResultRow
            :label="t('tools.ipv4-range-expander.table.addressesInRange')"
            test-id="addresses-in-range"
            :old-value="result.oldSize.toLocaleString(locale)"
            :new-value="result.newSize.toLocaleString(locale)"
          />
          <ResultRow
            :label="t('tools.ipv4-range-expander.table.cidr')"
            test-id="cidr"
            :old-value="result.extra ? '' : result.newCidr"
            :new-value="result.newCidr"
          />
        </tbody>
      </n-table>
      <p role="status" mt-3>
        {{ result.extra ? t('tools.ipv4-range-expander.extra', [result.extra.toLocaleString(locale)]) : t('tools.ipv4-range-expander.exact') }}
      </p>
    </template>
    <n-alert v-else-if="(rawStartAddress.trim() && !startValid) || (rawEndAddress.trim() && !endValid)" type="error">
      {{ t('tools.ipv4-range-expander.invalidAddress') }}
    </n-alert>
    <n-alert
      v-else-if="startValid && endValid"
      :title="$t('tools.ipv4-range-expander.errorTitle')"
      type="error"
    >
      <div my-3 op-70>
        {{ $t('tools.ipv4-range-expander.errorDesc') }}
      </div>

      <c-button @click="onSwitchStartEndClicked">
        <n-icon mr-2 :component="Exchange" depth="3" size="22" />
        {{ $t('tools.ipv4-range-expander.switchButton') }}
      </c-button>
    </n-alert>
  </div>
</template>

<style scoped>
.range-table {
  table-layout: fixed;
  overflow-wrap: anywhere;
}

@media (max-width: 600px) {
  .range-table :deep(td),
  .range-table :deep(th) {
    padding: 8px 5px;
  }
}
</style>
