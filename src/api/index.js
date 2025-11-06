// API 封装：与后端 RESTful 接口交互
// 约定后端基地址通过 vite.config.js 代理 /api -> http://localhost:8080
// 使用原生 fetch 实现 Ajax 异步请求

const base = '/api'

// 统一处理响应
async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`HTTP ${res.status} - ${text}`)
  }
  // 某些删除接口可能无内容，尽量安全处理
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) return res.json()
  return undefined
}

// 获取小组列表（支持名称模糊查询，默认按编号降序）
// 说明：后端返回形如 { code, msg, data: SquadUserVo[] } 的包裹结构，这里做统一解包与字段规范化
export async function fetchSquads(keyword = '') {
  // 与后端保持入参一致：name 为查询关键字
  const params = new URLSearchParams()
  if (keyword) params.set('name', keyword)
  const url = `${base}/squad/list?${params.toString()}`
  const res = await request(url)
  return normalizeSquads(res)
}

// 获取某个小组成员列表
// 获取某个小组成员列表
// 说明：后端返回 SquadUserVo 列表，这里转为前端需要的成员结构 { id, name, gender, age }
export async function fetchSquadMembers(squadId) {
  // 与后端路径保持一致：/squad/{id}/members
  const res = await request(`${base}/squad/${squadId}/members`)
  const list = unwrap(res)
  if (!Array.isArray(list)) return []
  // 规范化成员字段
  const seen = new Set()
  return list
    .map((vo) => {
      // 仅使用用户字段，避免误把小组字段（id/name）映射到成员
      const id = vo?.userId ?? null
      return {
        id,
        name: vo?.nickName ?? vo?.nick_name ?? '',
        gender: vo?.Gender ?? vo?.gender ?? '',
        age: vo?.Age ?? vo?.age ?? null,
      }
    })
    .filter((m) => {
      // 过滤无效成员：必须有用户id；名称为空则视为无效数据
      if (m.id == null) return false
      if (!m.name || String(m.name).trim() === '') return false
      if (seen.has(m.id)) return false
      seen.add(m.id)
      return true
    })
}

// 新增成员
export async function addMember(payload) {
  // payload: { name, gender, age, squadId }
  // 使用有效的接口路径：/members
  return await request(`${base}/members`, {
    method: 'POST',
    body: JSON.stringify({
      nickName: payload?.name,  // 后端需要 nickName 字段
      gender: payload?.gender,
      age: payload?.age,
      squadId: payload?.squadId,
    }),
  })
}

// 删除成员
export function deleteMember(memberId) {
  return request(`${base}/members/${memberId}`, { method: 'DELETE' })
}

// 供下拉选择使用的小组列表（可与 fetchSquads 复用，这里提供语义化方法）
export function fetchSquadOptions() {
  return fetchSquads('')
}

// --------------------
// 工具函数：统一解包与字段规范化
// --------------------

// 解包后端的 { code, msg, data } 结构，或直接返回数组
function unwrap(payload) {
  if (!payload) return []
  if (Array.isArray(payload)) return payload
  if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
  return payload
}

// 规范化小组列表字段，并根据 Id 去重
// 输入：SquadUserVo[] 或 { data: SquadUserVo[] }
// 输出：[{ id, name, members, score, slogan }]
function normalizeSquads(payload) {
  const list = unwrap(payload)
  if (!Array.isArray(list)) return []
  const map = new Map()
  for (const vo of list) {
    const id = vo?.Id ?? vo?.id
    if (id == null) continue
    if (!map.has(id)) {
      map.set(id, {
        id,
        name: vo?.name ?? '',
        members: vo?.num ?? 0,
        score: vo?.integral ?? 0,
        slogan: vo?.slogan ?? '',
      })
    }
  }
  return Array.from(map.values())
}