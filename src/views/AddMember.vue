<script setup>
// 添加人员页面：通过 Ajax 获取小组列表，进行表单校验并提交保存
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { fetchSquadOptions, addMember } from '@/api/index.js'

const router = useRouter()

// 下拉选项
const squadOptions = ref([])

// 表单模型
const form = ref({ name: '', gender: '', age: '', squadId: '' })

// 表单校验规则：所有字段非空
const rules = {
  name: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  age: [
    { required: true, message: '请输入年龄', trigger: 'blur' },
    { pattern: /^\d+$/, message: '年龄必须为正整数', trigger: 'blur' },
  ],
  squadId: [{ required: true, message: '请选择小组', trigger: 'change' }],
}

const formRef = ref()

// 加载小组下拉数据
onMounted(async () => {
  const list = await fetchSquadOptions()
  // 期望后端返回 {id,name} 字段
  squadOptions.value = Array.isArray(list) ? list : []
})

// 提交保存
function onSubmit() {
  formRef.value.validate(async (valid) => {
    if (!valid) return
    try {
      await addMember({
        name: form.value.name,
        gender: form.value.gender,
        age: Number(form.value.age),
        squadId: Number(form.value.squadId),
      })
      ElMessage.success('保存成功')
      router.push('/index')
    } catch (e) {
      ElMessage.error(String(e))
    }
  })
}

function onCancel() {
  router.back()
}
</script>

<template>
  <div class="page">
    <h2 class="title">添加人员</h2>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px" class="form">
      <el-form-item label="昵称" prop="name">
        <el-input v-model="form.name" placeholder="请输入昵称" />
      </el-form-item>
      <el-form-item label="性别" prop="gender">
        <el-select v-model="form.gender" placeholder="请选择">
          <el-option label="男" value="男" />
          <el-option label="女" value="女" />
        </el-select>
      </el-form-item>
      <el-form-item label="年龄" prop="age">
        <el-input v-model="form.age" placeholder="请输入年龄" />
      </el-form-item>
      <el-form-item label="所属小组" prop="squadId">
        <el-select v-model="form.squadId" placeholder="请选择">
          <el-option
            v-for="g in squadOptions"
            :key="g.id"
            :label="g.name"
            :value="g.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit">保存</el-button>
        <el-button class="ml8" @click="onCancel">返回</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped>
.page { padding: 16px 24px; }
.title { font-size: 20px; font-weight: 600; margin: 8px 0 16px; }
.ml8 { margin-left: 8px; }
.form { max-width: 520px; }
</style>