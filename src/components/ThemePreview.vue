<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { type Palette } from '../utils/colors';
import {
  type ExtendedPalette,
  isExtendedPalette,
  toLegacyPalette,
} from '../utils/colors_improved';
import { generateVSCodeTheme } from '../utils/export';
import { generateVSCodeTheme_improved } from '../utils/export_improved';
import { samples, type Language } from '../utils/samples';

const props = defineProps<{
  palette: Palette | ExtendedPalette;
  enhanced?: boolean;
}>();

const currentLanguage = ref<Language>('javascript');
const highlightedCode = ref('');
const isHighlighterReady = ref(false);
const isLoading = ref(false);
let highlighter: any = null;
let highlightSeq = 0;

const languages: { id: Language; label: string }[] = [
  { id: 'javascript', label: 'JS' },
  { id: 'python', label: 'PY' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
];

const display = computed(() => {
  const p = props.palette;
  if (isExtendedPalette(p)) {
    return {
      background: p.bg_primary,
      accent: p.accent_2,
      text: p.fg_primary,
      border: p.border,
      mode: p.mode,
    };
  }
  return {
    background: p.background,
    accent: p.accent,
    text: p.text,
    border: p.border,
    mode: p.mode,
  };
});

function buildTheme(name: string) {
  if (props.enhanced && isExtendedPalette(props.palette)) {
    return generateVSCodeTheme_improved(props.palette, name);
  }
  if (isExtendedPalette(props.palette)) {
    return generateVSCodeTheme(toLegacyPalette(props.palette), name);
  }
  return generateVSCodeTheme(props.palette, name);
}

function plainFallback() {
  highlightedCode.value = `<pre><code>${samples[currentLanguage.value]}</code></pre>`;
}

async function initHighlighter() {
  if (isLoading.value) return;
  isLoading.value = true;
  
  try {
    // @ts-ignore
    const shiki = await import('https://esm.sh/shiki@1.26.1');
    
    // Unique name required — Shiki ignores loadTheme() when name already exists
    highlighter = await shiki.createHighlighter({
      themes: [buildTheme(`dynamic-${++highlightSeq}`)],
      langs: ['javascript', 'python', 'html', 'css'],
    });
    
    isHighlighterReady.value = true;
    updateHighlight();
  } catch (err) {
    console.error('Failed to init shiki:', err);
    plainFallback();
  } finally {
    isLoading.value = false;
  }
}

async function updateHighlight() {
  if (!highlighter) return;
  const seq = ++highlightSeq;
  const themeName = `dynamic-${seq}`;

  try {
    await highlighter.loadTheme(buildTheme(themeName));
    if (seq !== highlightSeq) return;
    highlightedCode.value = highlighter.codeToHtml(samples[currentLanguage.value], {
      lang: currentLanguage.value,
      theme: themeName,
    });
  } catch (err) {
    console.error('Highlight failed:', err);
    if (seq === highlightSeq) plainFallback();
  }
}

onMounted(() => {
  initHighlighter();
});

watch(currentLanguage, () => {
  if (isHighlighterReady.value) updateHighlight();
});

watch(() => [props.palette, props.enhanced], () => {
  if (highlighter) updateHighlight();
});

const statusBarStyle = computed(() => ({
  backgroundColor: display.value.background,
  color: display.value.text + '80',
  borderTop: `1px solid ${display.value.border}20`,
}));
</script>

<template>
  <div class="w-full h-full p-1.5 rounded dark:border-black bg-black/1 dark:bg-white/2 border border-white/[5] overflow-hidden">
    <div class="w-full h-full flex flex-col font-mono text-[11px] select-none overflow-hidden bg-transparent rounded border border-black/5 dark:border-white/5">
      <div class="flex-1 flex overflow-hidden">
        <!-- Minimal Sidebar -->
        <div class="w-10 flex flex-col items-center py-4 gap-4 border-r border-black/5 dark:border-white/5" :style="{ backgroundColor: display.background }">
          <div class="w-4 h-4 rounded-sm border" :style="{ borderColor: display.accent + '40' }"></div>
          <div class="w-4 h-4 rounded-sm bg-black/5 dark:bg-white/5"></div>
          <div class="w-4 h-4 rounded-sm bg-black/5 dark:bg-white/5"></div>
        </div>
        
        <!-- Editor Area -->
        <div class="flex-1 flex flex-col overflow-hidden" :style="{ backgroundColor: display.background }">
          <!-- Tab Bar -->
          <div class="h-8 flex overflow-x-auto border-b border-black/5 dark:border-white/5">
            <button 
              v-for="lang in languages" 
              :key="lang.id"
              @click="currentLanguage = lang.id"
              class="px-4 flex items-center h-full border-r border-black/5 dark:border-white/5 relative"
              :class="[
                currentLanguage === lang.id ? '' : 'hover:text-zinc-400',
                display.mode === 'dark' 
                  ? (currentLanguage === lang.id ? 'text-zinc-100' : 'text-zinc-500')
                  : (currentLanguage === lang.id ? 'text-zinc-900 font-semibold' : 'text-zinc-500')
              ]"
              :style="currentLanguage === lang.id ? { borderBottom: `1px solid ${display.accent}80` } : {}"
            >
              <span class="text-[10px] tracking-tighter">{{ lang.label }}</span>
            </button>
          </div>

          <!-- Code Content -->
          <div class="flex-1 overflow-auto p-4 relative shiki-container">
            <div v-if="!isHighlighterReady" class="absolute inset-0 flex flex-col p-4 gap-2 opacity-20">
              <div class="h-2 rounded w-3/4 bg-white/50"></div>
              <div class="h-2 rounded w-1/2 bg-white/50"></div>
              <div class="h-2 rounded w-5/6 bg-white/50"></div>
            </div>
            <div v-else v-html="highlightedCode" class="shiki-preview"></div>
          </div>
        </div>
      </div>

      <!-- Status Bar -->
      <div class="h-5 flex items-center justify-between px-3 text-[9px] font-mono tracking-tighter uppercase" :style="statusBarStyle">
        <div class="flex items-center gap-3">
          <span>main*</span>
          <span class="opacity-50">0 ⚠ 0</span>
        </div>
        <div class="flex items-center gap-3">
          <span>UTF-8</span>
          <span>{{ currentLanguage }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.shiki-preview pre {
  margin: 0;
  background-color: transparent !important;
  white-space: pre-wrap;
  word-break: break-all;
}

.shiki-preview code {
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  line-height: 0.5;
  font-size: 11px;
  letter-spacing: -0.01em;
}

.shiki-preview .line {
  display: block;
}

.shiki-container::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.shiki-container::-webkit-scrollbar-thumb {
  background: rgba(128, 128, 128, 0.1);
  border-radius: 2px;
}

.shiki-container::-webkit-scrollbar-track {
  background: transparent;
}
</style>
