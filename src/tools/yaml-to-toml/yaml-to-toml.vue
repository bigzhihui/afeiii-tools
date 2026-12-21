<script setup lang="ts">
import { yamlToToml } from '../toml-to-json/toml.services';
</script>

<template>
  <format-transformer
    :input-label="$t('tools.yaml-to-toml.inputLabel')"
    :input-placeholder="$t('tools.yaml-to-toml.inputPlaceholder')"
    :input-error="$t('tools.yaml-to-toml.invalidYaml')"
    :output-label="$t('tools.yaml-to-toml.outputLabel')"
    output-language="toml"
    :transformer="yamlToToml"
  />
</template>
