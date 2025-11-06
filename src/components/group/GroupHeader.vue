<script setup>
// 顶部：加入人员按钮
// 通过 emits 通知父组件跳转到添加页面
import { defineEmits } from 'vue'

const emit = defineEmits(['add-member'])

function onAddClick() {
  emit('add-member')
}
</script>

<template>
  <div class="group-header">
    <el-button type="primary" @click="onAddClick">添加人员</el-button>
  </div>
  
</template>

<style scoped>
.group-header {
  display: flex;
  align-items: center;
}
</style>