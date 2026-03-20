import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    // 自动导入 Vue API (ref, reactive, computed, watch 等)
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'], // 这里包含了 ref, reactive
      dts: 'src/auto-imports.d.ts', // 生成类型声明文件，让 TS/IDE 不报错
      resolvers: [ElementPlusResolver()], // 同时自动导入 Element Plus 组件
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // css: {
  //   transformer: 'lightningcss',
  //   lightningcss: {
  //     // include: ['./src/**/*.{css,scss,vue}'],
  //     // // 开启某些规范化特性（取决于具体版本支持）
  //     // targets: browserslistToTargets(browserslist('>= 0.25%')),
  //   },
  // },
})
