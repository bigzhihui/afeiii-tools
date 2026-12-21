<script setup lang="ts">
import { tomlToYaml } from '../toml-to-json/toml.services';
</script>

<template>
  <format-transformer
    :input-label="$t('tools.toml-to-yaml.inputLabel')"
    :input-placeholder="$t('tools.toml-to-yaml.inputPlaceholder')"
    :input-error="$t('tools.toml-to-yaml.invalidToml')"
    :output-label="$t('tools.toml-to-yaml.outputLabel')"
    output-language="yaml"
    :transformer="tomlToYaml"
  />
</template>
