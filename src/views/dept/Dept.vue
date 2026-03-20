<template>
  <div class="dept-container">
    <!-- 搜索 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="部门:">
          <el-input
            v-model="searchForm.name"
            placeholder="部门名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态：">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="正常" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="handleSearch" type="primary">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <!-- 功能区 -->
      <el-row justify="space-between" class="table-header">
        <span>
          <el-button type="primary" size="small" @click="addEditDept">新增</el-button>
          <el-button type="primary" size="small" @click="addEditDept">导入</el-button>
          <el-button type="warning" size="small" @click="addEditDept">导出</el-button>
        </span>

        <span>
          <el-button type="info" size="small" @click="toggleAll()">{{
            isExpand ? '收起' : '展开'
          }}</el-button>
          <el-button type="info" size="small" @click="isShowSearch = !isShowSearch">{{
            isShowSearch ? '隐藏' : '显示'
          }}</el-button>
        </span>
      </el-row>
      <!-- 表格 -->
      <el-table
        row-key="id"
        ref="deptTableRef"
        :data="tableData"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        v-loading="loading"
        :stripe="true"
        class="table-content"
      >
        <el-table-column prop="name" label="部门名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="code" label="部门编码" width="150" />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              inline-prompt
              active-text="启"
              inactive-text="停"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="addEditDept(scope.row)">新增</el-button>
            <el-button link type="primary" @click="addEditDept(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增、编辑对话框 -->
    <DeptAddEdit
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :deptId="deptId"
      :deptTree="mockData"
      @closeDialog="closeDialog"
    />
  </div>
</template>

<script lang="ts" setup>
import DeptAddEdit from './components/DeptAddEdit.vue'
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'

// --- 模拟数据 ---
const mockData = [
  {
    id: 1,
    name: '总公司',
    code: 'HEAD',
    sort: 1,
    status: 1,
    createTime: '2026-01-01 10:00:00',
    children: [
      {
        id: 2,
        name: '研发部',
        code: 'RD',
        sort: 1,
        status: 1,
        createTime: '2026-01-02 10:00:00',
        parentId: 1,
        children: [
          {
            id: 4,
            name: '前端组',
            code: 'FE',
            sort: 1,
            status: 1,
            createTime: '2026-01-03 10:00:00',
            parentId: 2,
          },
          {
            id: 5,
            name: '后端组',
            code: 'BE',
            sort: 2,
            status: 1,
            createTime: '2026-01-03 10:00:00',
            parentId: 2,
          },
        ],
      },
      {
        id: 3,
        name: '市场部',
        code: 'MK',
        sort: 2,
        status: 0,
        createTime: '2026-01-02 11:00:00',
        parentId: 1,
        children: [],
      },
    ],
  },
]

// --- 状态定义 ---
const isShowSearch = ref(true)
const isExpand = ref(false)
const loading = ref(false)
let dialogVisible = ref(false)

const searchForm = reactive({
  name: '',
  status: null,
})

// 表格数据
let tableData = reactive([])

const deptTableRef = ref<typeof ElTable | null>(null)

// --- 方法定义 ---
// 全部展开/收起
const toggleAll = () => {
  isExpand.value = !isExpand.value
  expandTree(tableData)
  // nextTick(() => {
  //   expandTree(tableData)
  // })
}
function expandTree(tableData: Array<any> = []) {
  tableData.forEach((row: any) => {
    // 第二个参数可选，传 true 强制展开，false 强制收起，不传则切换
    deptTableRef.value?.toggleRowExpansion(row, isExpand.value)
    if (row.children) {
      expandTree(row.children)
    }
  })
}

function closeDialog() {
  dialogVisible.value = false
}

// 加载数据
const queryDeptList = () => {
  loading.value = true
  setTimeout(() => {
    // 模拟后端筛选逻辑
    let data = JSON.parse(JSON.stringify(mockData))
    tableData = data
    loading.value = false
  }, 500)
}

// 搜索
const handleSearch = () => {
  queryDeptList()
}

// 重置
const resetSearch = () => {
  searchForm.name = ''
  searchForm.status = null
  queryDeptList()
}

// 新增/修改部门
let deptId = ref('')
function addEditDept(deptId: String | undefined) {
  deptId = deptId
  dialogVisible.value = true
}

// 删除部门
function handleDelete(row: any) {
  const hasChildren = row.children && row.children.length > 0
  const msg = hasChildren
    ? `确定要删除部门【${row.name}】吗？\n注意：该部门下存在子部门，删除后将一并移除！`
    : `确定要删除部门【${row.name}】吗？`

  ElMessageBox.confirm(msg, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteDept(row.id)
    })
    .catch(() => {})
}

// 删除请求
function deleteDept(id: string) {
  // 这里调用后端 API
  ElMessage.success('删除成功')
  queryDeptList()
}

// 状态切换
function handleStatusChange(row: any) {
  const text = row.status === 1 ? '启用' : '停用'
  ElMessage.success(`已${text}部门：${row.name}`)
  // 这里调用后端 API 更新状态
}

// 加载数据
onMounted(() => {
  queryDeptList()
})
</script>

<style scoped>
.dept-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.search-card {
  margin-bottom: 20px;
}

.search-form .el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}

.table-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-header {
  margin-bottom: 15px;
}

:deep(.table-content) {
  --el-table-border-color: #d3d3d3;
  border: 1px solid #d3d3d3;
  border-bottom: none !important;
  width: 100%;
  height: calc(100% - 32px - 10px);
}

.table-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

/* 树形表格微调 */
:deep(.el-table__expand-icon) {
  font-size: 14px;
}
</style>
