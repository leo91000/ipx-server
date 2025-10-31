<script setup lang="ts">
const examples = [
  {
    title: 'Resize to width 300px',
    url: '/ipx/w_300/https://picsum.photos/1200/800',
    code: '/ipx/w_300/https://picsum.photos/1200/800',
  },
  {
    title: 'Resize and convert to WebP',
    url: '/ipx/w_400,f_webp/https://picsum.photos/1200/800',
    code: '/ipx/w_400,f_webp/https://picsum.photos/1200/800',
  },
  {
    title: 'Square crop 200x200',
    url: '/ipx/w_200,h_200,fit_cover/https://picsum.photos/1200/800',
    code: '/ipx/w_200,h_200,fit_cover/https://picsum.photos/1200/800',
  },
  {
    title: 'AVIF format with quality 80',
    url: '/ipx/w_300,f_avif,q_80/https://picsum.photos/1200/800',
    code: '/ipx/w_300,f_avif,q_80/https://picsum.photos/1200/800',
  },
]

const modifiers = [
  { name: 'w_[width]', description: 'Resize to specific width' },
  { name: 'h_[height]', description: 'Resize to specific height' },
  { name: 'f_[format]', description: 'Convert format (webp, avif, jpeg, png)' },
  { name: 'q_[quality]', description: 'Set quality (0-100)' },
  {
    name: 'fit_[mode]',
    description: 'Fit mode (cover, contain, fill, inside, outside)',
  },
  { name: 'blur_[amount]', description: 'Apply blur effect' },
  { name: 'grayscale', description: 'Convert to grayscale' },
  { name: 'rotate_[degrees]', description: 'Rotate image' },
  { name: 'flip', description: 'Flip horizontally' },
  { name: 'flop', description: 'Flip vertically' },
]

const config = {
  fsDir: import.meta.env.IPX_FS_DIR || './storage',
  allowedDomains: import.meta.env.IPX_ALLOWED_DOMAINS || 'All domains allowed',
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="container mx-auto px-4 py-12 max-w-6xl">
      <!-- Header -->
      <header class="text-center mb-12">
        <h1 class="text-5xl font-bold text-gray-900 mb-4">
          IPX Image Server
        </h1>
        <p class="text-xl text-gray-600">
          High-performance image optimization powered by Sharp
        </p>
      </header>

      <!-- Configuration -->
      <section class="bg-white rounded-xl shadow-lg p-8 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">
          Configuration
        </h2>
        <div class="grid md:grid-cols-2 gap-6">
          <div>
            <div
              class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2"
            >
              Filesystem Directory
            </div>
            <div
              class="text-lg text-gray-900 font-mono bg-gray-50 px-4 py-2 rounded"
            >
              {{ config.fsDir }}
            </div>
          </div>
          <div>
            <div
              class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2"
            >
              Allowed Domains
            </div>
            <div
              class="text-lg text-gray-900 font-mono bg-gray-50 px-4 py-2 rounded"
            >
              {{ config.allowedDomains }}
            </div>
          </div>
        </div>
      </section>

      <!-- Available Modifiers -->
      <section class="bg-white rounded-xl shadow-lg p-8 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">
          Available Modifiers
        </h2>
        <div class="grid md:grid-cols-2 gap-4">
          <div
            v-for="modifier in modifiers"
            :key="modifier.name"
            class="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
          >
            <code class="text-indigo-600 font-semibold">{{
              modifier.name
            }}</code>
            <p class="text-gray-600 text-sm mt-1">
              {{ modifier.description }}
            </p>
          </div>
        </div>
        <div class="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p class="text-sm text-gray-700">
            <strong>Tip:</strong> Combine multiple modifiers with commas, e.g.,
            <code class="bg-white px-2 py-1 rounded text-indigo-600">/ipx/w_300,f_webp,q_80/image.jpg</code>
          </p>
        </div>
      </section>

      <!-- Examples -->
      <section class="bg-white rounded-xl shadow-lg p-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">
          Live Examples
        </h2>
        <div class="grid md:grid-cols-2 gap-6">
          <div
            v-for="example in examples"
            :key="example.url"
            class="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
          >
            <div
              class="aspect-video bg-gray-100 flex items-center justify-center"
            >
              <img
                :src="example.url"
                :alt="example.title"
                class="max-w-full max-h-full object-contain"
                loading="lazy"
              >
            </div>
            <div class="p-4">
              <h3 class="font-semibold text-gray-900 mb-2">
                {{ example.title }}
              </h3>
              <code
                class="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded block overflow-x-auto"
              >
                {{ example.code }}
              </code>
            </div>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="text-center mt-12 text-gray-600">
        <p>
          Built with
          <a
            href="https://github.com/unjs/ipx"
            class="text-indigo-600 hover:underline"
            target="_blank"
          >IPX</a>,
          <a
            href="https://nitro.build"
            class="text-indigo-600 hover:underline"
            target="_blank"
          >Nitro</a>, and
          <a
            href="https://vuejs.org"
            class="text-indigo-600 hover:underline"
            target="_blank"
          >Vue</a>
        </p>
      </footer>
    </div>
  </div>
</template>
