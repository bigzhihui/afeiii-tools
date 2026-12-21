<script setup lang="ts">
import { tomlToJson } from './toml.services';
</script>

<template>
  <format-transformer
    :input-label="$t('tools.toml-to-json.inputLabel')"
    :input-placeholder="$t('tools.toml-to-json.inputPlaceholder')"
    :input-error="$t('tools.toml-to-json.invalidToml')"
    :output-label="$t('tools.toml-to-json.outputLabel')"
    output-language="json"
    :transformer="tomlToJson"
  />
</template>
