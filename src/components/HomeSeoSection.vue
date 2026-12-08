<script setup>
import { GUIDE_BODY_HTML } from '../content/homepage-seo-content.js';
</script>

<template>
  <article
    class="bg-white/80 dark:bg-gray-900/80 backdrop-blur rounded-2xl shadow-lg border border-white/30 dark:border-gray-700/50 p-6 sm:p-8 prose prose-sm sm:prose-base dark:prose-invert max-w-none text-gray-700 dark:text-gray-300"
    aria-labelledby="seo-guide-heading"
  >
    <div v-html="GUIDE_BODY_HTML" />
  </article>
</template>