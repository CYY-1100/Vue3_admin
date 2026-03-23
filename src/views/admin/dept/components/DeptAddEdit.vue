<template>
  <el-dialog v-model="props.dialogVisible" :title="dialogTitle" width="500px" @close="cancel()">
    <el-form ref="deptFormRef" :model="formData" :rules="formRules" label-width="80px">
      <el-form-item label="上级部门" prop="parentId">
        <el-tree-select
          v-model="formData.deptId"
          node-key="id"
          :data="deptTreeOptions"
          check-strictly
          placeholder="选择上级部门"
          :render-after-expand="false"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="部门名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入部门名称" />
      </el-form-item>
      <el-form-item label="部门编码" prop="code">
        <el-input v-model="formData.code" placeholder="例如：IT_DEPT" />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" style="width: 100%" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio label="正常" :value="1"></el-radio>
          <el-radio label="停用" :value="0"></el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel()">取消</el-button>
        <el-button @click="submitForm" type="primary" :loading="submitLoading">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { reactive, ref, computed } from 'vue'
import type { FormInstance } from 'element-plus'
const deptFormRef = ref<FormInstance>()
const emit = defineEmits(['closeDialog'])
const props = defineProps({
  dialogVisible: {
    type: Boolean,
    default: false, //
    required: true,
  },
  deptId: {
    type: String,
    required: false,
  },
  deptTree: {
    type: Array,
  },
})

// deptTreeOptions 数据示例
const deptTreeOptions = [
  {
    id: 1,
    label: '总公司',
    children: [
      {
        id: 101,
        label: '研发中心',
        children: [
          { id: 10101, label: '前端组' },
          { id: 10102, label: '后端组' },
          { id: 10103, label: '测试组' },
        ],
      },
      {
        id: 102,
        label: '市场部',
        children: [
          { id: 10201, label: '国内营销' },
          { id: 10202, label: '海外营销' },
        ],
      },
      {
        id: 103,
        label: '人力资源部',
        // 没有 children 属性或为空数组时，节点不会显示展开图标
      },
    ],
  },
  {
    id: 2,
    label: '分公司A',
    children: [
      { id: 201, label: '财务部' },
      { id: 202, label: '行政部' },
    ],
  },
]

function cancel() {
  emit('closeDialog')
}

// --- 状态定义 ---
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = computed(() => (props.deptId ? '编辑部门' : '新增部门'))

const formRules = {
  currDeptId: [{ required: true, message: '请选择上级部门', trigger: 'change' }],
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入部门编码', trigger: 'blur' }],
}

const formData = reactive({
  id: null,
  deptId: '',
  name: '',
  code: '',
  sort: 0,
  status: 1,
})

// 提交表单
function submitForm() {
  if (!deptFormRef.value) return
  deptFormRef.value.validate((valid: boolean) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        submitLoading.value = false
        dialogVisible.value = false
        ElMessage.success(formData.id ? '修改成功' : '新增成功')
      }, 800)
    }
  })
}

// 重置表单
function resetForm() {
  if (deptFormRef.value) {
    deptFormRef.value.resetFields()
  }
  formData.id = null
  formData.deptId = ''
  formData.name = ''
  formData.code = ''
  formData.sort = 0
  formData.status = 1
}

// 请求部门tree数据
function queryDepeTree() {}

// 请求部门详情
function queryDepetDetailById() {}

// 新增
function addDept() {
  resetForm()
  let id = props.deptId

  dialogVisible.value = true
}

// 编辑
function editDept() {
  resetForm()
  let id = props.deptId
  dialogVisible.value = true
}

// 加载数据
onMounted(() => {
  queryDepetDetailById()
  queryDepeTree()
})
</script>
<style scoped></style>
