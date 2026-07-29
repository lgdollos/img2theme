<script setup lang="ts">
import { computed } from 'vue';
import sampleImg from '../assets/sample.png';

const props = defineProps<{
  isDark?: boolean;
}>();

// Hardcoded colors matched to theme-dark.json and theme-light.json
const colors = computed(() => {
  if (props.isDark) {
    return {
      bg: '#2a282e',
      sidebar: '#2a282e',
      border: '#faaf7030',
      accent: '#faaf70', // Keyword/Accent
      blue: '#2db7e5',   // Function/Type
      orange: '#ff8758', // String/Constant
      text: '#eaddc4',   // Foreground
      textMuted: '#eaddc480',
      comment: '#93a5b3',
    };
  }
  return {
    bg: '#eaddc4',
    sidebar: '#eaddc4',
    border: '#4b211430',
    accent: '#4b2114',
    blue: '#00498d',
    orange: '#8a2100',
    text: '#2a282e',
    textMuted: '#2a282e80',
    comment: '#6c5143',
  };
});

const lines = computed(() => [
  { width: 'w-3/4', color: colors.value.comment },
  { width: 'w-1/2', color: colors.value.accent },
  { width: 'w-5/6', color: colors.value.blue },
  { width: 'w-2/3', color: colors.value.orange },
  { width: 'w-1/2', color: colors.value.text },
  { width: 'w-3/4', color: colors.value.accent },
  { width: 'w-2/3', color: colors.value.blue },
  { width: 'w-1/2', color: colors.value.comment },
  { width: 'w-3/4', color: colors.value.orange },
]);
</script>

<template>
  <div class="w-full max-w-2xl mx-auto mb-12 flex flex-col md:flex-row gap-4 items-center justify-center transition-opacity duration-500">
    <!-- Left: Image Board -->
    <div class="relative w-full md:w-1/2 aspect-[4/3] rounded-lg overflow-hidden border border-black/5 dark:border-white/10 bg-[var(--bg-color)] shadow-2xl group">
      <img :src="sampleImg" alt="Sample" class="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0" />
      <div class="absolute inset-x-0 bottom-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out bg-gradient-to-t from-black/40 via-black/10 to-transparent">
        <div class="flex gap-2 justify-end">
          <div class="w-4 h-4 rounded-sm shadow-lg border border-white/20" style="background-color: #faaf70"></div>
          <div class="w-4 h-4 rounded-sm shadow-lg border border-white/20" style="background-color: #2db7e5"></div>
          <div class="w-4 h-4 rounded-sm shadow-lg border border-white/20" style="background-color: #ff8758"></div>
          <div class="w-4 h-4 rounded-sm shadow-lg border border-white/20" style="background-color: #eaddc4"></div>
          <div class="w-4 h-4 rounded-sm shadow-lg border border-white/20" style="background-color: #93a5b3"></div>
          <div class="w-4 h-4 rounded-sm shadow-lg border border-white/20" style="background-color: #2a282e"></div>
        </div>
      </div>
    </div>

    <!-- Right: Miniature Editor -->
    <div class="w-full md:w-1/2 aspect-[4/3] p-1.5 rounded-lg bg-[var(--bg-color)] border border-black/5 dark:border-white/10 shadow-2xl overflow-hidden">
      <div class="w-full h-full flex flex-col font-mono text-[11px] select-none overflow-hidden rounded border border-black/5 dark:border-white/10" :style="{ backgroundColor: colors.bg, borderColor: colors.border }">
        <div class="flex-1 flex overflow-hidden">
          <!-- Sidebar -->
          <div class="w-10 flex flex-col items-center py-4 gap-4 border-r" :style="{ backgroundColor: colors.bg, borderColor: colors.border }">
            <div class="w-4 h-4 rounded-sm border" :style="{ borderColor: colors.accent + '40' }"></div>
            <div class="w-4 h-4 rounded-sm bg-black/5 dark:bg-white/5"></div>
            <div class="w-4 h-4 rounded-sm bg-black/5 dark:bg-white/5"></div>
          </div>
          
          <!-- Editor Area -->
          <div class="flex-1 flex flex-col overflow-hidden">
            <!-- Tab Bar -->
            <div class="h-8 flex border-b" :style="{ borderColor: colors.border }">
              <div class="px-4 flex items-center h-full border-r text-[10px] tracking-tighter" :style="{ color: colors.accent, borderColor: colors.border }">JS</div>
              <div class="px-4 flex items-center h-full border-r text-[10px] tracking-tighter" :style="{ color: colors.textMuted, borderColor: colors.border }">PY</div>
              <div class="px-4 flex items-center h-full border-r text-[10px] tracking-tighter" :style="{ color: colors.textMuted, borderColor: colors.border }">HTML</div>
            </div>

            <!-- Abstract Code Content -->
            <div class="flex-1 p-6 flex flex-col gap-3">
              <div 
                v-for="(line, i) in lines" 
                :key="i"
                :class="['h-2 rounded-full opacity-90', line.width]"
                :style="{ backgroundColor: line.color }"
              ></div>
              
              <div class="mt-4 flex gap-2">
                <div class="h-2 w-16 rounded-full" :style="{ backgroundColor: colors.textMuted + '40' }"></div>
                <div class="h-2 w-24 rounded-full" :style="{ backgroundColor: colors.blue }"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Status Bar -->
        <div class="h-5 flex items-center justify-between px-3 text-[9px] tracking-tighter uppercase border-t" :style="{ backgroundColor: colors.bg, color: colors.accent, borderColor: colors.border }">
          <div class="flex items-center gap-3">
            <span>main*</span>
            <span class="opacity-50">0 ⚠ 0</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="opacity-80">UTF-8</span>
            <span class="opacity-80">javascript</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
