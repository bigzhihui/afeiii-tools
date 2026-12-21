<script setup lang="ts">
import InputCopyable from '../../components/InputCopyable.vue';
import { computeChmodOctalRepresentation, computeChmodSymbolicRepresentation, parseChmod } from './chmod-calculator.service';

import type { Group, Scope } from './chmod-calculator.types';

const { t } = useI18n();

const scopes = computed<{ scope: Scope; title: string }[]>(() => [
  { scope: 'read', title: t('tools.chmod-calculator.scopes.read') },
  { scope: 'write', title: t('tools.chmod-calculator.scopes.write') },
  { scope: 'execute', title: t('tools.chmod-calculator.scopes.execute') },
]);
const groups: Group[] = ['owner', 'group', 'public'];

const input = ref('640');
const permissions = computed(() => parseChmod(input.value));
const symbolic = computed(() => permissions.value ? computeChmodSymbolicRepresentation({ permissions: permissions.value }) : '');
const command = computed(() => permissions.value ? `chmod ${computeChmodOctalRepresentation({ permissions: permissions.value })} ./example.txt` : '');

function setPermission(group: Group, scope: Scope, checked: boolean) {
  const next = parseChmod(input.value.trim() || '000');
  if (next) {
    next[group][scope] = checked;
    input.value = computeChmodOctalRepresentation({ permissions: next });
  }
}
</script>

<template>
  <div>
    <c-input-text
      v-model:value="input"
      :label="t('tools.chmod-calculator.mode')"
      :placeholder="t('tools.chmod-calculator.placeholder')"
      test-id="mode"
      clearable
      raw-text
      mb-3
    />
    <n-alert v-if="input.trim() && !permissions" type="error" mb-3>
      {{ t('tools.chmod-calculator.invalid') }}
    </n-alert>
    <n-table :bordered="false" :bottom-bordered="false" single-column class="permission-table">
      <thead>
        <tr>
          <th class="text-center" scope="col" />
          <th class="text-center" scope="col">
            {{ $t('tools.chmod-calculator.groups.owner') }}
          </th>
          <th class="text-center" scope="col">
            {{ $t('tools.chmod-calculator.groups.group') }}
          </th>
          <th class="text-center" scope="col">
            {{ $t('tools.chmod-calculator.groups.public') }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="{ scope, title } of scopes" :key="scope">
          <td class="line-header">
            {{ title }}
          </td>
          <td v-for="group of groups" :key="group" class="text-center">
            <n-checkbox
              :checked="permissions?.[group][scope] ?? false"
              :disabled="!permissions && !!input.trim()"
              :aria-label="`${t(`tools.chmod-calculator.groups.${group}`)} ${title}`"
              size="large"
              @update:checked="(checked: boolean) => setPermission(group, scope, checked)"
            />
          </td>
        </tr>
      </tbody>
    </n-table>

    <InputCopyable :value="symbolic" :label="t('tools.chmod-calculator.symbolic')" :copy-disabled="!permissions" placeholder="—" readonly my-4 />
    <InputCopyable :value="command" :label="t('tools.chmod-calculator.command')" :copy-disabled="!permissions" placeholder="—" readonly />
  </div>
</template>

<style lang="less" scoped>
.permission-table {
  td,
  th {
    padding: 15px;

    @media screen and (max-width: 600px) {
      padding: 5px;
    }
  }
}
.line-header {
  font-weight: bold;
  text-align: right;
  max-width: 80px;
}
.text-center {
  text-align: center;
}
</style>
