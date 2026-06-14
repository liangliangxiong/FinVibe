import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';

// 纯 JavaScript 配置文件。
// 核心目标：
// 1. @ 指向 src，保持导入路径稳定。
// 2. Element Plus 自动按需导入，减少手动 import。
// 3. 按需导入 sass 版本样式，结合 src/styles/element.scss 覆盖主题变量。
export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      imports: ['vue', 'vue-router', 'pinia'],
      resolvers: [
        ElementPlusResolver({
          importStyle: 'sass',
          directives: true,
        }),
      ],
      dts: false,
    }),
    Components({
      resolvers: [
        ElementPlusResolver({
          importStyle: 'sass',
          directives: true,
        }),
      ],
      dts: false,
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // 让 Element Plus 按需导入的组件样式读取我们的主题变量。
        additionalData: `@use "${path.resolve(__dirname, 'src/styles/element.scss')}" as *;`,
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
