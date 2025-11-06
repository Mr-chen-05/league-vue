<script setup>
// 团建活动组织管理系统页面
// 布局：标题（居中） + 顶部操作区（左按钮/右搜索） + 列表表格
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import GroupHeader from '@/components/group/GroupHeader.vue'
import GroupSearch from '@/components/group/GroupSearch.vue'
import GroupTable from '@/components/group/GroupTable.vue'
import { useGroupStore } from '@/stores/groupStore'

const store = useGroupStore()
const router = useRouter()

onMounted(() => {
  // 首页加载：获取小组列表（默认按编号降序）
  store.loadSquads()
})

// 跳转到添加人员页面
function gotoAddPage() {
  router.push('/add')
}
</script>

<template>
  <div class="page">
    <!-- 标题 -->
    <h1 class="title">团建活动组织管理系统</h1>

    <!-- 顶部操作区（左按钮/右搜索） -->
    <div class="top-bar">
      <GroupHeader @add-member="gotoAddPage" />
      <GroupSearch />
    </div>

    <!-- 表格列表（居中容器） -->
    <div class="table-wrap">
      <GroupTable />
    </div>

    <!-- 添加人员改为独立页面，此处不再使用弹窗 -->
  </div>
  
</template>

<style scoped>
.page { padding: 16px 24px; max-width: 1120px; margin: 0 auto; }
.title {
  text-align: center;
  font-size: 24px;
  font-weight: 700;
  margin: 16px 0 24px;
}
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
/* 表格容器：居中且自适应宽度 */
.table-wrap { width: 100%; }
</style>