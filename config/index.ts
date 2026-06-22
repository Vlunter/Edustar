import { defineConfig, type UserConfigExport } from '@tarojs/cli'

export default defineConfig({
  projectName: 'edustar-app',
  date: '2026-6-22',
  designWidth: 375,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    375: 2,
    828: 1.81 / 2
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  framework: 'vue3',
  cache: {
    enable: false
  },
  h5: {
    title: '启智·星图 Edu-Star',
    router: {
      mode: 'browser'
    },
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: {
        enable: true
      }
    }
  },
  plugins: [
    '@tarojs/plugin-framework-vue3',
    '@tarojs/plugin-platform-h5'
  ],
  sass: {
    resource: ['src/app.scss'],
    data: `$primary-color: #4A90D9; $bg-color: #F5F7FA;`
  }
} satisfies UserConfigExport)
