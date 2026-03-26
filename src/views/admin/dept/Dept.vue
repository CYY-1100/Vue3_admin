<template>
  <div class="wh100 col">
    <!-- 搜索区 -->
    <el-card shadow="never" class="mb-16" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="部门名称:">
          <el-input v-model="searchForm.name" placeholder="请输入部门名称" clearable @keyup.enter="handleSearch" />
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

    <!-- 数据展示 -->
    <el-card shadow="never" class="flex_1" :loading="loading">
      <!-- 功能区 -->
      <el-row justify="space-between" class="mb-16">
        <span>
          <el-button type="primary" size="small" @click="addEditDept()">新增</el-button>
          <el-button type="warning" size="small" plain @click="handleExport">导出</el-button>
        </span>

        <span>
          <el-button type="info" size="small" @click="toggleExpand">
            {{ isExpand ? '收起' : '展开' }}表格
          </el-button>
          <el-button type="info" size="small" @click="isShowSearch = !isShowSearch">
            {{ isShowSearch ? '隐藏' : '显示' }}搜索
          </el-button>
          <ColumnSettings v-model:columns="columns" />
        </span>
      </el-row>

      <!-- 表格 -->
      <BaseTable ref="baseTableRef" row-key="id" :columns="columns" :data="tableData" :pagination="pagination"
        :height="'560px'" @sort-change="sortChange" @update:pagination="handlePaginationUpdate">

        <template #status="{ row }">
          <el-switch v-model="row.status" :active-value="1" :inactive-value="0" inline-prompt active-text="启"
            inactive-text="停" @change="handleStatusChange(row)" />
        </template>

        <template #action="{ row }">
          <el-button link type="primary" size="small" @click="addEditDept(row)">新增</el-button>
          <el-button link type="primary" size="small" @click="addEditDept(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </BaseTable>

      <!-- 分页 -->
      <BasePager :pagination="pagination" @update:pagination="handlePaginationUpdate" />
    </el-card>

    <!-- 新增、编辑对话框 -->
    <DeptAddEdit v-if="dialogVisible" :dialogVisible="dialogVisible" :deptId="deptId" :deptTree="mockData"
      @closeDialog="closeDialog" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import BaseTable, { TableColumn } from '@/components/BaseTable.vue';
import BasePager, { PaginationConfig } from '@/components/BasePager.vue';
import ColumnSettings from '@/components/ColumnSettings.vue'
import DeptAddEdit from './components/DeptAddEdit.vue'

// 1. 定义表头
const columns = ref<TableColumn[]>([
  { prop: 'name', label: '部门名称', minWidth: 200, show: true },
  { prop: 'code', label: '部门编码', width: 150, show: true },
  { prop: 'sort', label: '排序', width: 80, align: 'center', show: true },
  { prop: 'status', label: '状态', width: 100, show: true },
  { prop: 'createTime', label: '创建时间', width: 180, show: true },
  { prop: 'action', label: '操作', width: 180, fixed: 'right' }
])

// 模拟数据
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
        children: [
          { id: 4, name: '前端组', code: 'FE', sort: 1, status: 1, createTime: '2026-01-03 10:00:00' },
          { id: 5, name: '后端组', code: 'BE', sort: 2, status: 1, createTime: '2026-01-03 10:00:00' },
        ],
      },
      {
        id: 3,
        name: '市场部',
        code: 'MK',
        sort: 2,
        status: 0,
        createTime: '2026-01-02 11:00:00',
        children: [],
      },
    ],
  },
]

const tableData = ref<any[]>([])
const loading = ref(false)
const isShowSearch = ref(true)
const isExpand = ref(false)
const dialogVisible = ref(false)
const deptId = ref('')

const pagination = reactive<PaginationConfig>({
  currentPage: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 100
})

const searchForm = reactive({
  name: '',
  status: null as number | null,
})

const baseTableRef = ref()

// 展开/收起
const toggleExpand = () => {
  isExpand.value = !isExpand.value
  tableData.value.forEach((row: any) => {
    baseTableRef.value?.tableRef?.toggleRowExpansion(row, isExpand.value)
    if (row.children) {
      expandTree(row.children, isExpand.value)
    }
  })
}

const expandTree = (data: any[], expand: boolean) => {
  data.forEach((row: any) => {
    baseTableRef.value?.tableRef?.toggleRowExpansion(row, expand)
    if (row.children) {
      expandTree(row.children, expand)
    }
  })
}

const closeDialog = () => {
  dialogVisible.value = false
}

const queryDeptList = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = JSON.parse(JSON.stringify(mockData))
    loading.value = false
  }, 500)
}

const handleSearch = () => {
  queryDeptList()
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.status = null
  queryDeptList()
}

const handlePaginationUpdate = (newConfig: PaginationConfig) => {
  console.log('分页更新:', newConfig)
}

const sortChange = (row: any) => {
  console.log(row)
}

const addEditDept = (row?: any) => {
  deptId.value = row ? row.id : ''
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  const hasChildren = row.children && row.children.length > 0
  const msg = hasChildren
    ? `确定要删除部门【${row.name}】吗？\n注意：该部门下存在子部门，删除后将一并移除！`
    : `确定要删除部门【${row.name}】吗？`

  ElMessageBox.confirm(msg, '警告', { type: 'warning' })
    .then(() => {
      ElMessage.success('删除成功')
      queryDeptList()
    })
    .catch(() => {})
}

const handleStatusChange = (row: any) => {
  if(row.name){
    const text = row.status === 1 ? '启用' : '停用'
    ElMessage.success(`已${text}部门：${row.name}`)
  }
}

const handleExport = () => {
  ElMessage.info('导出功能')
}

onMounted(() => {
  queryDeptList()
})
</script>

<style scoped>
.search-form .el-form-item {
  margin: 2px 16px 2px 0px;
}
</style>
