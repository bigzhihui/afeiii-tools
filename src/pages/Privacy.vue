<script setup lang="ts">
import { advertising, portalPrivacy } from '@/afeiii-links.json';
</script>

<template>
  <c-markdown :markdown="$t('privacyPage.content', { advertising, portalPrivacy })" mx-auto mt-50px max-w-600px px-4 pb-16 />
</template>
