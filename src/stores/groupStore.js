// 团建活动组织管理系统 - 小组数据仓库
// 功能：管理小组列表数据、搜索过滤、展开详情等逻辑

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { fetchSquads, fetchSquadMembers, deleteMember } from '@/api/index.js'

export const useGroupStore = defineStore('groupStore', () => {
  // 小组原始列表数据（来自后端）
  const groups = ref([])

  // 搜索关键字（按小组名称）
  const keyword = ref('')

  // 计算：根据关键字过滤后的列表
  const filteredGroups = computed(() => {
    const k = keyword.value.trim().toLowerCase()
    if (!k) return groups.value
    return groups.value.filter((g) => (g.name || '').toLowerCase().includes(k))
  })

  // 行展开状态管理：使用 id 记录已展开的行
  const expandedRowIds = ref(new Set())
  // 每个小组的成员列表缓存
  const membersMap = ref(new Map())

  // 切换展开状态
  async function toggleExpand(id) {
    if (expandedRowIds.value.has(id)) {
      // 为了触发响应式更新，修改后重新赋值
      expandedRowIds.value.delete(id)
      expandedRowIds.value = new Set(expandedRowIds.value)
      return
    }
    expandedRowIds.value.add(id)
    // 触发响应式更新
    expandedRowIds.value = new Set(expandedRowIds.value)
    // 若未加载过成员，则请求后端
    if (!membersMap.value.has(id)) {
      try {
        const list = await fetchSquadMembers(id)
        membersMap.value.set(id, Array.isArray(list) ? list : [])
      } catch (e) {
        ElMessage.error(`加载成员失败：${e?.message || e}`)
        membersMap.value.set(id, [])
      }
    }
  }

  // 加入人员（示例动作）：实际项目可弹窗或跳转页面
  // 删除成员：调用后端并更新显示
  async function removeMember(memberId, squadId) {
    try {
      await deleteMember(memberId)
      // 成员列表刷新
      const list = await fetchSquadMembers(squadId)
      membersMap.value.set(squadId, Array.isArray(list) ? list : [])
      // 同时更新小组人数（从成员列表长度回写）
      const g = groups.value.find((x) => x.id === squadId)
      if (g) g.members = membersMap.value.get(squadId)?.length || 0
      // 为了确保主表其它统计字段（如积分/口号等）也保持最新，这里进行一次主表刷新
      // 注意：若后端删除成员会影响积分等聚合数据，刷新主表可避免显示过期数据
      await loadSquads()
    } catch (e) {
      ElMessage.error(`删除成员失败：${e?.message || e}`)
    }
  }

  // 设置搜索关键字
  function setKeyword(v) {
    keyword.value = v
  }

  // 加载小组列表（首页/搜索）
  async function loadSquads() {
    try {
      const list = await fetchSquads(keyword.value)
      // 兜底排序（若后端未按 id desc）
      const sorted = Array.isArray(list)
        ? [...list].sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
        : []
      groups.value = sorted
    } catch (e) {
      ElMessage.error(`加载小组失败：${e?.message || e}`)
      groups.value = []
    }
  }

  return {
    groups,
    keyword,
    filteredGroups,
    expandedRowIds,
    // 展开行 key 数组，供 el-table 使用
    expandedKeys: computed(() => Array.from(expandedRowIds.value)),
    membersMap,
    toggleExpand,
    removeMember,
    setKeyword,
    loadSquads,
  }
})