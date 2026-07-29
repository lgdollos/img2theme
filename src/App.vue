<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { extractPalette, generateInitialPalette, optimizePalette, type Palette } from './utils/colors';
import { generateVSCodeTheme, downloadTheme, exportExtension } from './utils/export';
import {
  generateInitialPalette_improved,
  optimizePalette_improved,
  isExtendedPalette,
  type ExtendedPalette
} from './utils/colors_improved';
import {
  generateVSCodeTheme_improved,
  downloadTheme_improved,
  exportExtension_improved
} from './utils/export_improved';
import Dropzone from './components/Dropzone.vue';
import ThemePreview from './components/ThemePreview.vue';
import DemoPreview from './components/DemoPreview.vue';
import { RefreshCcw, Moon, Sun } from 'lucide-vue-next';

const selectedImage = ref<string | null>(null);
const lastRawColors = ref<number[][] | null>(null);
const variants = ref<{
  dark: { raw: Palette; optimized: Palette };
  light: { raw: Palette; optimized: Palette };
} | null>(null);

const variants_improved = ref<{
  dark: { raw: ExtendedPalette; optimized: ExtendedPalette };
  light: { raw: ExtendedPalette; optimized: ExtendedPalette };
} | null>(null);

const useImproved = ref(true);

const selectedMode = ref<'light' | 'dark'>('dark');
const showOptimized = ref(true);
const isProcessing = ref(false);
const themeName = ref('');

const isAppDarkMode = ref(true);

watch(isAppDarkMode, (val) => {
  if (val) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}, { immediate: true });

function clearWorkspace() {
  selectedImage.value = null;
  lastRawColors.value = null;
  variants.value = null;
  variants_improved.value = null;
}

function ensureClassicVariants(colors: number[][]) {
  if (variants.value) return;
  const darkRaw = generateInitialPalette(colors, 'dark');
  const lightRaw = generateInitialPalette(colors, 'light');
  variants.value = {
    dark: { raw: darkRaw, optimized: optimizePalette(darkRaw) },
    light: { raw: lightRaw, optimized: optimizePalette(lightRaw) },
  };
}

watch(useImproved, (improved) => {
  if (!improved && lastRawColors.value) {
    ensureClassicVariants(lastRawColors.value);
  }
});

async function onImageSelected(src: string) {
  selectedImage.value = src;
  themeName.value = '';
  isProcessing.value = true;
  try {
    const colors = await extractPalette(src);
    lastRawColors.value = colors;
    selectedMode.value = 'dark';
    variants.value = null;

    const darkRaw_improved = generateInitialPalette_improved(colors, 'dark');
    const lightRaw_improved = generateInitialPalette_improved(colors, 'light');

    variants_improved.value = {
      dark: {
        raw: darkRaw_improved,
        optimized: optimizePalette_improved(darkRaw_improved),
      },
      light: {
        raw: lightRaw_improved,
        optimized: optimizePalette_improved(lightRaw_improved),
      },
    };

    if (!useImproved.value) {
      ensureClassicVariants(colors);
    }
  } catch (err) {
    console.error('Extraction failed:', err);
  } finally {
    isProcessing.value = false;
  }
}

const currentPalette = computed(() => {
  if (useImproved.value) {
    if (!variants_improved.value) return null;
    const modeVariants = variants_improved.value[selectedMode.value];
    return showOptimized.value ? modeVariants.optimized : modeVariants.raw;
  }
  if (!variants.value) return null;
  const modeVariants = variants.value[selectedMode.value];
  return showOptimized.value ? modeVariants.optimized : modeVariants.raw;
});

const previewColors = computed(() => {
  const p = currentPalette.value;
  if (!p) return [];
  if (isExtendedPalette(p)) {
    return [
      p.bg_primary,
      p.fg_primary,
      p.accent_1,
      p.accent_2,
      p.accent_3,
      p.accent_4,
      p.accent_5,
      p.accent_6,
    ];
  }
  return [p.accent, p.vibrant, p.muted, p.sidebar, p.border, p.input];
});

function themeNameParts(rawName: string) {
  const words = rawName.split(/\s+/).filter(word => word.length > 0);
  return {
    title: words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' '),
    pascal: words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(''),
  };
}

async function handleDownload() {
  const rawName = themeName.value.trim() || 'img2theme';
  const { title, pascal } = themeNameParts(rawName);

  if (useImproved.value && variants_improved.value) {
    const lightPalette = showOptimized.value
      ? variants_improved.value.light.optimized
      : variants_improved.value.light.raw;
    const darkPalette = showOptimized.value
      ? variants_improved.value.dark.optimized
      : variants_improved.value.dark.raw;

    try {
      await exportExtension_improved(lightPalette, darkPalette, rawName);
    } catch (err) {
      console.error('Export failed:', err);
      const sourcePalette = showOptimized.value
        ? variants_improved.value[selectedMode.value].optimized
        : variants_improved.value[selectedMode.value].raw;
      downloadTheme_improved(
        generateVSCodeTheme_improved(sourcePalette, title),
        `${pascal}.json`
      );
    }
    return;
  }

  if (lastRawColors.value) ensureClassicVariants(lastRawColors.value);
  if (!variants.value) return;

  const lightPalette = showOptimized.value
    ? variants.value.light.optimized
    : variants.value.light.raw;
  const darkPalette = showOptimized.value
    ? variants.value.dark.optimized
    : variants.value.dark.raw;

  try {
    await exportExtension(lightPalette, darkPalette, rawName);
  } catch (err) {
    console.error('Export failed:', err);
    const palette = showOptimized.value
      ? variants.value[selectedMode.value].optimized
      : variants.value[selectedMode.value].raw;
    downloadTheme(generateVSCodeTheme(palette, title), `${pascal}.json`);
  }
}
</script>

<template>
  <div class="h-screen flex flex-col text-[var(--text-color)] font-sans overflow-hidden transition-colors duration-300">
    <!-- Header -->
    <header class="flex items-center justify-between px-6 py-4 border-b border-black/5 dark:border-white/5">
      <div class="flex items-center gap-2">
        <span 
          @click="clearWorkspace" 
          class="text-xs font-mono tracking-tighter text-zinc-900 dark:text-zinc-200 cursor-pointer hover:opacity-70 transition-opacity select-none"
        >
          img2theme
        </span>
      </div>
      <div class="flex items-center gap-4">
        <button @click="isAppDarkMode = !isAppDarkMode" class="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
          <Sun v-if="isAppDarkMode" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>
        <a href="https://github.com/lgdollos/img2theme" target="_blank" rel="noopener noreferrer" class="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            stroke-width="2" 
            stroke-linecap="round" 
            stroke-linejoin="round" 
            class="w-4 h-4"
          >
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.28 1.15-.28 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
          </svg>
        </a>
      </div>
    </header>

    <main class="flex-1 flex flex-col items-center justify-center p-6 overflow-hidden">
      <Transition name="page" mode="out-in">
        <!-- Empty State -->
        <div v-if="!selectedImage" key="dropzone" class="max-w-4xl w-full flex flex-col items-center">
          <div class="text-center my-6">
            <h1 class="text-2xl font-medium text-zinc-900 dark:text-zinc-200 mb-3 tracking-tight">Image to IDE Theme</h1>
            <p class="text-zinc-500 tracking-tight text-sm font-light">Generate your own color theme for Cursor and VS Code</p>
          </div>
          
          <DemoPreview :is-dark="isAppDarkMode" />
          
          <Dropzone @image-selected="onImageSelected" />
        </div>

        <!-- Active State -->
        <div v-else key="preview" class="w-full max-w-5xl h-full flex flex-col lg:flex-row gap-8 overflow-hidden py-4">
          <!-- Left: Preview & Controls -->
          <div class="flex-1 flex flex-col min-h-0">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="text-xs font-medium text-zinc-500 uppercase tracking-wide">Preview</h2>
              <div class="flex items-center gap-4">
                <!-- Mode Toggle (iOS Segmented Control) -->
                <div class="relative flex items-center p-0.5 bg-black/5 dark:bg-white/5 rounded-lg border border-black/5 dark:border-white/5 w-28 h-7">
                  <div 
                    class="absolute h-[22px] w-[54px] bg-white dark:bg-zinc-800 rounded-md shadow-sm transition-all duration-200 ease-out"
                    :style="{ transform: selectedMode === 'light' ? 'translateX(52px)' : 'translateX(0)' }"
                  ></div>
                  <button 
                    @click="selectedMode = 'dark'"
                    class="relative z-10 flex-1 text-[10px] font-medium transition-colors duration-200"
                    :class="selectedMode === 'dark' ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 dark:text-zinc-500'"
                  >
                    Dark
                  </button>
                  <button 
                    @click="selectedMode = 'light'"
                    class="relative z-10 flex-1 text-[10px] font-medium transition-colors duration-200"
                    :class="selectedMode === 'light' ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 dark:text-zinc-500'"
                  >
                    Light
                  </button>
                </div>
                <div class="relative group/tooltip">
                  <button
                    @click="showOptimized = !showOptimized"
                    class="h-7 w-[4.25rem] flex items-center justify-center text-[10px] font-medium tracking-tight rounded-md border border-black/5 dark:border-white/5 transition-colors"
                    :class="showOptimized ? 'text-zinc-900 dark:text-zinc-200 bg-black/5 dark:bg-white/5' : 'text-zinc-400 dark:text-zinc-600'"
                  >
                    {{ showOptimized ? 'Optimized' : 'Raw' }}
                  </button>
                  <div class="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[9px] rounded opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity duration-75 whitespace-nowrap z-50">
                    Optimized mode adjusts extracted colors for better contrast and readability
                    <div class="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-zinc-900 dark:border-b-zinc-100"></div>
                  </div>
                </div>
                <div class="relative group/tooltip">
                  <button
                    @click="useImproved = !useImproved"
                    class="h-7 w-[5rem] flex items-center justify-center text-[10px] font-medium tracking-tight rounded-md border border-black/5 dark:border-white/5 transition-colors"
                    :class="useImproved ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/5 dark:bg-emerald-400/5' : 'text-zinc-400 dark:text-zinc-600'"
                  >
                    {{ useImproved ? 'Enhanced' : 'Classic' }}
                  </button>
                  <div class="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-[9px] rounded opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity duration-75 whitespace-nowrap z-50">
                    Enhanced: 30+ tokens, adaptive opacity, hue family preservation
                    <div class="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-zinc-900 dark:border-b-zinc-100"></div>
                  </div>
                </div>
                <button 
                  @click="clearWorkspace"
                  class="h-7 w-7 flex items-center justify-center text-zinc-400 dark:text-zinc-600 rounded-md border border-black/5 dark:border-white/5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-200 active:bg-black/5 dark:active:bg-white/5 active:text-zinc-900 dark:active:text-zinc-200"
                >
                  <RefreshCcw class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div class="flex-1 min-h-0 bg-[var(--bg-color)] rounded border border-black/5 dark:border-white/10 shadow-sm overflow-hidden">
              <ThemePreview v-if="currentPalette" :palette="currentPalette" :enhanced="useImproved" />
            </div>
          </div>

          <!-- Right: Actions & Image -->
          <div class="w-full lg:w-64 flex flex-col gap-6">
            <div class="space-y-4">
              <h2 class="text-xs font-medium text-zinc-500 uppercase tracking-wide">Source</h2>
              <div class="aspect-video rounded border border-black/5 dark:border-white/5 overflow-hidden bg-[var(--bg-color)] shadow-sm group relative">
                <img :src="selectedImage" class="w-full h-full object-cover grayscale-[0.2] transition-transform duration-700 group-hover:scale-105" alt="Source" />
                <div class="absolute inset-x-0 bottom-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out bg-gradient-to-t from-black/40 via-black/10 to-transparent">
                  <div class="flex gap-2 justify-end">
                    <div 
                      v-for="color in previewColors" 
                      :key="color"
                      class="w-4 h-4 rounded-sm shadow-lg border border-white/20"
                      :style="{ backgroundColor: color }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="space-y-4">
              <h2 class="text-xs font-medium text-zinc-500 uppercase tracking-wide">Export</h2>
              <div class="space-y-3">
                <input 
                  v-model="themeName"
                  type="text"
                  placeholder="Theme Name"
                  class="w-full px-3 py-2 bg-transparent border border-black/5 dark:border-white/5 rounded text-xs text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-700 focus:outline-none focus:border-zinc-300 dark:focus:border-zinc-500 transition-colors font-mono"
                />
                <button 
                  @click="handleDownload"
                  :disabled="!themeName.trim()"
                  class="group w-full py-2.5 bg-zinc-900 dark:bg-zinc-200 text-white dark:text-black rounded text-[11px] font-bold uppercase tracking-wider hover:bg-black dark:hover:bg-white transition-colors disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Download
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    width="24" 
                    height="24" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    stroke-width="2" 
                    stroke-linecap="round" 
                    stroke-linejoin="round" 
                    class="w-3.5 h-3.5 -mt-0.5"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <g class="transition-transform duration-300 -translate-y-1 group-hover:translate-y-0">
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" x2="12" y1="15" y2="3" />
                    </g>
                  </svg>
                </button>
              </div>
            </div>

            <div class="mt-auto pt-6 border-t border-black/5 dark:border-white/5 space-y-4 text-[10px] text-zinc-500 dark:text-zinc-600 font-mono uppercase tracking-tighter">
              <div class="space-y-1">
                <p>1. Unzip and copy to extensions folder</p>
                <div class="pl-4 space-y-0.5 opacity-70 normal-case">
                  <p>VS Code: ~/.vscode/extensions</p>
                  <p>Cursor: ~/.cursor/extensions</p>
                </div>
              </div>
              <div class="space-y-1">
                <p>2. Reload window</p>
                <p class="pl-4 opacity-70 normal-case">(Cmd+Shift+P > "Reload Window")</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </main>

    <!-- Footer -->
    <footer class="px-6 pt-1.5 pb-2 text-[10px] font-mono text-zinc-400 dark:text-zinc-700 flex justify-between items-center border-t border-black/5 dark:border-white/5">
      <span>© 2026 x2y</span>
    </footer>
  </div>
</template>

<style>
/* Reset font and apply global styles */
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
}

pre, code {
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

.page-enter-active,
.page-leave-active {
  transition: all 0.3s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>
