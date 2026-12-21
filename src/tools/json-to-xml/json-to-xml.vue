<script setup lang="ts">
import { jsonToXml } from '@/utils/xml-conversion';
import examples from '@/tool-examples.json';
</script>

<template>
  <format-transformer
    :input-label="$t('tools.json-to-xml.inputLabel')"
    :input-default="examples['json-to-xml'][0]"
    :input-placeholder="$t('tools.json-to-xml.inputPlaceholder')"
    :input-error="$t('tools.json-to-xml.invalidJson')"
    :output-label="$t('tools.json-to-xml.outputLabel')"
    output-language="xml"
    :transformer="jsonToXml"
  />
</template>
