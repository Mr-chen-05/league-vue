<script setup>
// 表格：显示小组列表（编号/名称/成员数量/积分/口号/操作）
// 并支持展开成员列表、删除成员
import { useGroupStore } from '@/stores/groupStore'
import { ElMessageBox, ElMessage } from 'element-plus'

const store = useGroupStore()

// 展开/隐藏成员列表
async function onToggleExpand(row) {
  await store.toggleExpand(row.id)
}

// 删除成员
async function onRemoveMember(member, squadId) {
  try {
    await ElMessageBox.confirm('确认要删除该成员吗？', '提示', { type: 'warning' })
    await store.removeMember(member.id, squadId)
    ElMessage.success('成员已删除')
  } catch (e) {
    // 点击取消或异常
    ElMessage.error('已取消')
  }
}
</script>

<template>
  <!-- 使用 Element Plus 行展开，将成员信息直接显示在对应行下方 -->
  <el-table
    :data="store.filteredGroups"
    border
    style="width: 100%"
    row-key="id"
    :expand-row-keys="store.expandedKeys"
    :table-layout="'auto'"
  >
    <!-- 行展开区域：仅显示成员列表（user相关），不重复显示小组信息 -->
    <el-table-column type="expand">
      <template #default="{ row }">
        <!-- 展开区域包裹：当成员为空时显示提示与“暂无数据”，不展示多余的表头 -->
        <div class="expand-wrap">

          <!-- 成员表（灰色主题） -->
          <el-table
            :data="store.membersMap.get(row.id) || []"
            border
            class="member-table"
            style="width: 100%"
            :table-layout="'auto'"
            :show-header="(store.membersMap.get(row.id)?.length || 0) > 0"
            empty-text="暂无数据"
          >
            <!-- 去除固定列宽，使成员表在展开区域中自适应占满整行宽度 -->
            <el-table-column prop="id" label="人员编号" width="120" />
            <el-table-column prop="name" label="昵称" />
            <!-- 仅当该组成员至少有一个填写了性别/年龄时才显示对应列，避免出现整列空白的 td -->
            <el-table-column
              v-if="(store.membersMap.get(row.id) || []).some(m => !!m.gender)"
              prop="gender"
              label="性别"
            />
            <el-table-column
              v-if="(store.membersMap.get(row.id) || []).some(m => m.age !== null && m.age !== '')"
              prop="age"
              label="年龄"
            />
            <el-table-column label="操作">
              <template #default="{ row: m }">
                <el-link type="danger" @click="onRemoveMember(m, row.id)">删除</el-link>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </template>
    </el-table-column>
    <!-- 编号：确保文字横向显示，列宽固定为120且居中 -->
    <el-table-column prop="id" width="120" align="center">
      <template #header>
        <span class="nowrap">编号</span>
      </template>
      <template #default="{ row }">
        <span class="nowrap">{{ row.id }}</span>
      </template>
    </el-table-column>

    <!-- 小组名称 -->
    <el-table-column prop="name" label="小组名称" />

    <!-- 成员数量 -->
    <el-table-column prop="members" label="成员数量" />

    <!-- 积分 -->
    <el-table-column prop="score" label="积分" />

    <!-- 口号 -->
    <el-table-column prop="slogan" label="口号" />

    <!-- 操作：点击展开/隐藏当前行的成员信息 -->
    <el-table-column label="操作">
      <template #default="{ row }">
        <el-link type="primary" @click="onToggleExpand(row)">
          {{ store.expandedRowIds.has(row.id) ? '隐藏' : '展开' }}
        </el-link>
      </template>
    </el-table-column>
  </el-table>
</template>

<style scoped>
/* 展开区域外层：控制空提示与表格的间距 */
.expand-wrap { width: 100%; }
.expand-tip { margin-bottom: 8px; }

/* 隐藏 Element Plus 自带的展开图标与列占位，仅使用“操作”列的按钮控制展开/隐藏，避免左侧出现空白 */
:deep(.el-table__expand-icon) { display: none; }
/* 彻底移除展开列（表头与表体）以消除编号左侧空白 */
:deep(.el-table__expand-column) { display: none !important; width: 0 !important; padding: 0 !important; }
:deep(.el-table__border-left-patch) { display: none; }

/* 灰色主题：文本颜色 #808080，背景 #F5F5F5，悬停保持灰色 */
.member-table {
  color: #808080;
  background-color: #F5F5F5;
}
.member-table :deep(.el-table__header-wrapper) { background: #F5F5F5; }
.member-table :deep(.el-table__row) { background: #F5F5F5; color: #808080; }
.member-table :deep(.el-table__row:hover) { background-color: #F5F5F5; color: #808080; }
/* 操作链接统一灰色（悬停不变色） */
.member-table :deep(.el-link),
.member-table :deep(.el-link:hover) { color: #808080; }
/* 防止中文在窄宽度下按字符换行，保证“编号”等文字横向显示 */
/* 保持中英文不换行，避免按字符折行 */
.nowrap { white-space: nowrap; word-break: keep-all; }
</style>