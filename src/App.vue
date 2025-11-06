<script setup>
// 根组件仅渲染路由视图，页面内容在具体视图中实现
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
  
</template>

<style scoped>
/* 可以在此添加全局的布局样式（如背景色等），当前保持简洁 */
</style>
