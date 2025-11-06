<script setup>
// 右上角搜索栏：输入小组名称，触发搜索
import { ref, watch } from 'vue'
import { useGroupStore } from '@/stores/groupStore'

const store = useGroupStore()

// 本地输入框绑定值（与仓库 keyword 同步）
const input = ref(store.keyword)

// 当输入变化时，同步到仓库（保留用户输入）
watch(input, (v) => store.setKeyword(v))

// 点击“查询”按钮：调用后端查询并保留输入
async function onSearch() {
  store.setKeyword(input.value)
  await store.loadSquads()
}
</script>

<template>
  <div class="group-search">
    <el-input
      v-model="input"
      placeholder="小组名称"
      clearable
      style="width: 240px"
    />
    <el-button type="primary" class="ml8" @click="onSearch">查询</el-button>
  </div>
</template>

<style scoped>
.group-search {
  display: flex;
  align-items: center;
}
.ml8 { margin-left: 8px; }
</style>