<script setup lang="ts">
import { xmlToJson } from '@/utils/xml-conversion';
import examples from '@/tool-examples.json';
</script>

<template>
  <format-transformer
    :input-label="$t('tools.xml-to-json.inputLabel')"
    :input-default="examples['xml-to-json'][0]"
    :input-placeholder="$t('tools.xml-to-json.inputPlaceholder')"
    :input-error="$t('tools.xml-to-json.invalidXml')"
    :output-label="$t('tools.xml-to-json.outputLabel')"
    output-language="json"
    :transformer="xmlToJson"
  />
</template>
