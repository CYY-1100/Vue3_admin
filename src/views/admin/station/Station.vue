<template>
  <div class="wh100 col">
    <!-- 搜索区 -->
    <el-card shadow="never" class="mb-16" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="岗位名称:">
          <el-input v-model="searchForm.name" placeholder="请输入岗位名称" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="岗位编码:">
          <el-input v-model="searchForm.code" placeholder="请输入岗位编码" clearable @keyup.enter="handleSearch" />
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
          <el-button type="primary" size="small" @click="addEditPosition()">新增</el-button>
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
          <el-button link type="primary" size="small" @click="addEditPosition(row)">新增</el-button>
          <el-button link type="primary" size="small" @click="addEditPosition(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </BaseTable>

      <!-- 分页 -->
      <BasePager :pagination="pagination" @update:pagination="handlePaginationUpdate"></BasePager>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import BaseTable, { TableColumn } from '@/components/BaseTable.vue'
import BasePager, { PaginationConfig } from '@/components/BasePager.vue'
import ColumnSettings from '@/components/ColumnSettings.vue'

// 1. 定义表头
const columns = ref<TableColumn[]>([
  { prop: 'name', label: '岗位名称', minWidth: 200, show: true },
  { prop: 'code', label: '岗位编码', width: 150, show: true },
  { prop: 'deptName', label: '所属部门', width: 180, show: true },
  { prop: 'sort', label: '排序', width: 80, align: 'center', show: true },
  { prop: 'status', label: '状态', width: 100, show: true },
  { prop: 'createTime', label: '创建时间', width: 180, show: true },
  { prop: 'action', label: '操作', width: 180, fixed: 'right' }
])

// 模拟数据
const mockData = [
  {
    id: 101,
    name: '高级技术专家',
    code: 'POS_TECH_01',
    deptName: '研发部',
    sort: 1,
    status: 1,
    createTime: '2026-01-05 09:00:00',
    children: [],
  },
  {
    id: 102,
    name: '前端开发工程师',
    code: 'POS_FE_01',
    deptName: '研发部',
    sort: 2,
    status: 1,
    createTime: '2026-01-05 09:30:00',
    children: [
      { id: 1021, name: '初级前端工程师', code: 'POS_FE_JR', deptName: '研发部', sort: 1, status: 1, createTime: '2026-01-06 10:00:00' },
    ],
  },
  {
    id: 103,
    name: '后端开发工程师',
    code: 'POS_BE_01',
    deptName: '研发部',
    sort: 3,
    status: 1,
    createTime: '2026-01-05 09:30:00',
    children: [],
  },
  {
    id: 201,
    name: '市场总监',
    code: 'POS_MK_DIR',
    deptName: '市场部',
    sort: 1,
    status: 0,
    createTime: '2026-01-04 14:00:00',
    children: [],
  },
  {
    id: 202,
    name: '销售经理',
    code: 'POS_MK_MGR',
    deptName: '市场部',
    sort: 2,
    status: 1,
    createTime: '2026-01-04 14:30:00',
    children: [],
  },
]

const tableData = ref<any[]>([])
const loading = ref(false)
const isShowSearch = ref(true)
const isExpand = ref(false)
const dialogVisible = ref(false)

const pagination = reactive<PaginationConfig>({
  currentPage: 1,
  pageSize: 10,
  pageSizes: [10, 20, 50, 100],
  total: 100
})

const searchForm = reactive({
  name: '',
  code: '',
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

const queryPositionList = () => {
  loading.value = true
  setTimeout(() => {
    tableData.value = JSON.parse(JSON.stringify(mockData))
    loading.value = false
  }, 300)
}

const handleSearch = () => {
  queryPositionList()
}

const resetSearch = () => {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = null
  queryPositionList()
}

const handlePaginationUpdate = (newConfig: PaginationConfig) => {
  console.log('分页更新:', newConfig)
}

const sortChange = (row: any) => {
  console.log(row)
}

const addEditPosition = (row?: any) => {
  ElMessage.info(row ? '编辑岗位' : '新增岗位')
}

const handleExport = () => {
  ElMessage.info('导出功能')
}

const handleDelete = (row: any) => {
  const hasChildren = row.children && row.children.length > 0
  const msg = hasChildren
    ? `确定要删除岗位【${row.name}】吗？\n注意：该岗位下存在子岗位，删除后将一并移除！`
    : `确定要删除岗位【${row.name}】吗？`

  ElMessageBox.confirm(msg, '警告', { type: 'warning' })
    .then(() => {
      ElMessage.success('删除成功')
      queryPositionList()
    })
    .catch(() => { })
}

const handleStatusChange = (row: any) => {
  if (row.name) {
    ElMessage.success(`已${row.status === 1 ? '启用' : '停用'}岗位：${row.name}`)
  }
}

onMounted(() => {
  queryPositionList()
})
</script>

<style scoped>
.search-form .el-form-item {
  margin: 2px 16px 2px 0px;
}
</style>
