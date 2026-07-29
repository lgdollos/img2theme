<script setup lang="ts">
import { ref } from 'vue';
import { Image } from 'lucide-vue-next';

const emit = defineEmits(['image-selected']);
const isDragging = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

function handleFile(file: File) {
  if (file && file.type.startsWith('image/')) {
    const reader = new FileReader();
    reader.onload = (e) => {
      emit('image-selected', e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }
}

function onDrop(e: DragEvent) {
  isDragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file) handleFile(file);
}

function onFileSelect(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) handleFile(file);
}
</script>

<template>
  <div 
    class="relative w-full p-24 mb-8 border rounded transition-all duration-200 flex flex-col items-center justify-center cursor-pointer group bg-[var(--bg-color)] overflow-hidden"
    :class="isDragging ? 'border-zinc-400 dark:border-zinc-500 shadow-inner' : 'border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 shadow-sm'"
    @dragover.prevent="isDragging = true"
    @dragleave.prevent="isDragging = false"
    @drop.prevent="onDrop"
    @click="fileInputRef?.click()"
  >
    <!-- Background Dots -->
    <div class="absolute inset-0 bg-dots text-zinc-900/10 dark:text-zinc-100/10 pointer-events-none"></div>

    <!-- Corner Marks -->
    <div class="absolute top-2 left-2 w-2 h-2 border-t border-l border-zinc-300 dark:border-zinc-700 pointer-events-none"></div>
    <div class="absolute top-2 right-2 w-2 h-2 border-t border-r border-zinc-300 dark:border-zinc-700 pointer-events-none"></div>
    <div class="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-zinc-300 dark:border-zinc-700 pointer-events-none"></div>
    <div class="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-zinc-300 dark:border-zinc-700 pointer-events-none"></div>

    <input 
      type="file" 
      ref="fileInputRef" 
      class="hidden" 
      accept="image/*"
      @change="onFileSelect"
    />
    
    <div class="relative z-10 mb-3 text-zinc-600 group-hover:text-zinc-400 transition-colors">
      <Image class="w-5 h-5" />
    </div>
    
    <h3 class="relative z-10 text-xs font-mono uppercase tracking-widest text-zinc-500 group-hover:text-zinc-300 mb-1 transition-colors text-center">
      Pick image
      <br />
      <span class="text-xs opacity-70 uppercase tracking-widest">(or drag & drop here)</span>
    </h3>
    <p class="relative z-10 text-[10px] text-zinc-600 font-mono uppercase tracking-tighter">JPEG, PNG, WEBP</p>
  </div>
</template>

<style scoped>
.bg-dots {
  background-image: radial-gradient(circle, currentColor 0.5px, transparent 0.5px);
  background-size: 5px 5px;
}
</style>
