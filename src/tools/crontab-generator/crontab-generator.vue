<script setup lang="ts">
import cronstrue from 'cronstrue/i18n';
import { isCronValid, normalizeCron, shortcuts } from './cron';
import { withDefaultOnError } from '@/utils/defaults';
import { useStyleStore } from '@/stores/style.store';

const { t, locale } = useI18n();

const styleStore = useStyleStore();

const cron = ref('40 * * * *');
const cronstrueConfig = reactive({
  verbose: true,
  dayOfWeekStartIndexZero: true,
  use24HourTimeFormat: true,
  throwExceptionOnParseError: true,
});

const helpers = computed(() => [
  {
    symbol: '*',
    meaning: t('tools.crontab-generator.meanings.anyValue'),
    example: '* * * * *',
    equivalent: t('tools.crontab-generator.meanings.everyMinute'),
  },
  {
    symbol: '-',
    meaning: t('tools.crontab-generator.meanings.rangeValues'),
    example: '1-10 * * * *',
    equivalent: t('tools.crontab-generator.meanings.minutes1Through10'),
  },
  {
    symbol: ',',
    meaning: t('tools.crontab-generator.meanings.listValues'),
    example: '1,10 * * * *',
    equivalent: t('tools.crontab-generator.meanings.minutes1And10'),
  },
  {
    symbol: '/',
    meaning: t('tools.crontab-generator.meanings.stepValues'),
    example: '*/10 * * * *',
    equivalent: t('tools.crontab-generator.meanings.every10Minutes'),
  },
  {
    symbol: '@yearly',
    meaning: t('tools.crontab-generator.meanings.yearly'),
    example: '@yearly',
    equivalent: shortcuts['@yearly'],
  },
  {
    symbol: '@annually',
    meaning: t('tools.crontab-generator.meanings.sameAsYearly'),
    example: '@annually',
    equivalent: shortcuts['@annually'],
  },
  {
    symbol: '@monthly',
    meaning: t('tools.crontab-generator.meanings.monthly'),
    example: '@monthly',
    equivalent: shortcuts['@monthly'],
  },
  {
    symbol: '@weekly',
    meaning: t('tools.crontab-generator.meanings.weekly'),
    example: '@weekly',
    equivalent: cronstrueConfig.dayOfWeekStartIndexZero ? shortcuts['@weekly'] : '0 0 * * 1',
  },
  {
    symbol: '@daily',
    meaning: t('tools.crontab-generator.meanings.daily'),
    example: '@daily',
    equivalent: shortcuts['@daily'],
  },
  {
    symbol: '@midnight',
    meaning: t('tools.crontab-generator.meanings.sameAsDaily'),
    example: '@midnight',
    equivalent: shortcuts['@midnight'],
  },
  {
    symbol: '@hourly',
    meaning: t('tools.crontab-generator.meanings.hourly'),
    example: '@hourly',
    equivalent: shortcuts['@hourly'],
  },
  {
    symbol: '@reboot',
    meaning: t('tools.crontab-generator.meanings.reboot'),
    example: '@reboot',
    equivalent: t('tools.crontab-generator.meanings.reboot'),
  },
]);

const tableHeaders = computed(() => [
  { key: 'symbol', label: t('tools.crontab-generator.symbol') },
  { key: 'meaning', label: t('tools.crontab-generator.meaning') },
  { key: 'example', label: t('tools.crontab-generator.example') },
  { key: 'equivalent', label: t('tools.crontab-generator.equivalent') },
]);

const cronString = computed(() => {
  if (!isCronValid(cron.value)) {
    return '';
  }
  const expression = normalizeCron(cron.value);
  if (expression === '@reboot') {
    return t('tools.crontab-generator.meanings.reboot');
  }
  return withDefaultOnError(() => cronstrue.toString(expression, {
    ...cronstrueConfig,
    dayOfWeekStartIndexZero: cron.value.trim().startsWith('@') || cronstrueConfig.dayOfWeekStartIndexZero,
    locale: locale.value === 'zh' ? 'zh_CN' : 'en',
  }), '');
});

const cronWatch = [cronString];
const cronValidationRules = computed(() => [
  {
    validator: () => Boolean(cronString.value),
    message: t('tools.crontab-generator.invalid'),
  },
]);
</script>

<template>
  <c-card>
    <div mx-auto max-w-sm>
      <c-input-text
        v-model:value="cron"
        size="large"
        placeholder="* * * * *"
        :validation-rules="cronValidationRules"
        :validation-watch="cronWatch"
        mb-3
      />
    </div>

    <div class="cron-string">
      {{ cronString }}
    </div>

    <n-divider />

    <div flex justify-center>
      <n-form :show-feedback="false" label-width="190" label-placement="left">
        <n-form-item :label="t('tools.crontab-generator.verbose')">
          <n-switch v-model:value="cronstrueConfig.verbose" :aria-label="t('tools.crontab-generator.verbose')" />
        </n-form-item>
        <n-form-item :label="t('tools.crontab-generator.use24Hour')">
          <n-switch v-model:value="cronstrueConfig.use24HourTimeFormat" :aria-label="t('tools.crontab-generator.use24Hour')" />
        </n-form-item>
        <n-form-item :label="t('tools.crontab-generator.daysStartAtZero')">
          <n-switch v-model:value="cronstrueConfig.dayOfWeekStartIndexZero" :aria-label="t('tools.crontab-generator.daysStartAtZero')" />
        </n-form-item>
      </n-form>
    </div>
  </c-card>
  <c-card>
    <pre v-if="locale === 'zh'">
┌──────────── [可选] 秒 (0 - 59)
| ┌────────── 分钟 (0 - 59)
| | ┌──────── 小时 (0 - 23)
| | | ┌────── 日期 (1 - 31)
| | | | ┌──── 月份 (1 - 12) 或 jan,feb,mar,apr ...
| | | | | ┌── 星期 {{ cronstrueConfig.dayOfWeekStartIndexZero ? '(0–7，周日=0 或 7)' : '(1–7，周日=1)' }} 或 sun,mon ...
| | | | | |
* * * * * *</pre>
    <pre v-else>
┌──────────── [optional] seconds (0 - 59)
| ┌────────── minute (0 - 59)
| | ┌──────── hour (0 - 23)
| | | ┌────── day of month (1 - 31)
| | | | ┌──── month (1 - 12) OR jan,feb,mar,apr ...
| | | | | ┌── day of week {{ cronstrueConfig.dayOfWeekStartIndexZero ? '(0–7, Sunday=0 or 7)' : '(1–7, Sunday=1)' }} OR sun,mon ...
| | | | | |
* * * * * *</pre>

    <div v-if="styleStore.isSmallScreen">
      <c-card v-for="{ symbol, meaning, example, equivalent } in helpers" :key="symbol" mb-3 important:border-none>
        <div>
          {{ t('tools.crontab-generator.symbol') }}: <strong>{{ symbol }}</strong>
        </div>
        <div>
          {{ t('tools.crontab-generator.meaning') }}: <strong>{{ meaning }}</strong>
        </div>
        <div>
          {{ t('tools.crontab-generator.example') }}:
          <strong><code>{{ example }}</code></strong>
        </div>
        <div>
          {{ t('tools.crontab-generator.equivalent') }}: <strong>{{ equivalent }}</strong>
        </div>
      </c-card>
    </div>

    <c-table v-else :data="helpers" :headers="tableHeaders" />
  </c-card>
</template>

<style lang="less" scoped>
::v-deep(input) {
  font-size: 30px;
  font-family: monospace;
  padding: 5px;
  text-align: center;
}

.cron-string {
  text-align: center;
  font-size: 22px;
  opacity: 0.8;
  margin: 5px 0 15px;
}

pre {
  overflow: auto;
  padding: 10px 0;
}
</style>
