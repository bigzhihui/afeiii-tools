<script setup lang="ts">
import { jsonToToml } from '../toml-to-json/toml.services';
</script>

<template>
  <format-transformer
    :input-label="$t('tools.json-to-toml.inputLabel')"
    :input-placeholder="$t('tools.json-to-toml.inputPlaceholder')"
    :input-error="$t('tools.json-to-toml.invalidJson')"
    :output-label="$t('tools.json-to-toml.outputLabel')"
    output-language="toml"
    :transformer="jsonToToml"
  />
</template>
