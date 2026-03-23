<template>
  <div class="position-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="岗位名称:">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入岗位名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="岗位编码:">
          <el-input
            v-model="searchForm.code"
            placeholder="请输入岗位编码"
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
          <el-button type="primary" size="small" @click="addEditPosition()">新增岗位</el-button>
          <el-button type="primary" size="small" @click="handleImport">导入</el-button>
          <el-button type="warning" size="small" @click="handleExport">导出</el-button>
        </span>

        <span>
          <!-- 如果岗位不需要树形展开，可以隐藏此按钮，这里保留以兼容职级体系 -->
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
        ref="positionTableRef"
        :data="tableData"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        v-loading="loading"
        :stripe="true"
        class="table-content"
      >
        <el-table-column prop="name" label="岗位名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="code" label="岗位编码" width="150" />
        <el-table-column prop="deptName" label="所属部门" width="180" show-overflow-tooltip />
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
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="addEditPosition(scope.row)">新增子岗</el-button>
            <el-button link type="primary" @click="addEditPosition(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'

// --- 模拟数据 (岗位列表) ---
// 岗位通常是扁平的，或者按职级分类。这里模拟了带有“所属部门”信息的结构。
const mockData = [
  {
    id: 101,
    name: '高级技术专家',
    code: 'POS_TECH_01',
    deptName: '研发部',
    deptId: 2,
    sort: 1,
    status: 1,
    createTime: '2026-01-05 09:00:00',
    children: [], // 岗位下通常不再有子岗位，除非是职级细分
  },
  {
    id: 102,
    name: '前端开发工程师',
    code: 'POS_FE_01',
    deptName: '研发部',
    deptId: 2,
    sort: 2,
    status: 1,
    createTime: '2026-01-05 09:30:00',
    children: [
      {
        id: 1021,
        name: '初级前端工程师',
        code: 'POS_FE_JR',
        deptName: '研发部',
        deptId: 2,
        sort: 1,
        status: 1,
        createTime: '2026-01-06 10:00:00',
      },
    ],
  },
  {
    id: 103,
    name: '后端开发工程师',
    code: 'POS_BE_01',
    deptName: '研发部',
    deptId: 2,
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
    deptId: 3,
    sort: 1,
    status: 0, // 停用示例
    createTime: '2026-01-04 14:00:00',
    children: [],
  },
  {
    id: 202,
    name: '销售经理',
    code: 'POS_MK_MGR',
    deptName: '市场部',
    deptId: 3,
    sort: 2,
    status: 1,
    createTime: '2026-01-04 14:30:00',
    children: [],
  },
]

// 模拟部门树数据（用于新增/编辑时选择所属部门）
const mockDeptTree = [
  {
    id: 1,
    name: '总公司',
    children: [
      { id: 2, name: '研发部' },
      { id: 3, name: '市场部' },
    ],
  },
]

// --- 状态定义 ---
const isShowSearch = ref(true)
const isExpand = ref(false)
const loading = ref(false)
const dialogVisible = ref(false)
const currentPositionId = ref<string | undefined>(undefined)

const searchForm = reactive({
  name: '',
  code: '',
  status: null as number | null,
})

// 表格数据
const tableData = ref<any[]>([])

const positionTableRef = ref<typeof ElTable | null>(null)

// --- 方法定义 ---

// 全部展开/收起
const toggleAll = () => {
  isExpand.value = !isExpand.value
  expandTree(tableData.value)
}

function expandTree(data: Array<any> = []) {
  data.forEach((row: any) => {
    positionTableRef.value?.toggleRowExpansion(row, isExpand.value)
    if (row.children && row.children.length > 0) {
      expandTree(row.children)
    }
  })
}

function closeDialog() {
  dialogVisible.value = false
  queryPositionList() // 关闭后刷新列表
}

// 加载数据
const queryPositionList = () => {
  loading.value = true
  setTimeout(() => {
    // 模拟后端筛选逻辑
    let data = JSON.parse(JSON.stringify(mockData))

    // 简单的前端过滤模拟
    // if (searchForm.name) {
    //   data = data.filter((item) => item.name.includes(searchForm.name))
    // }
    // if (searchForm.code) {
    //   data = data.filter((item) => item.code.includes(searchForm.code))
    // }
    // if (searchForm.status !== null && searchForm.status !== undefined) {
    //   data = data.filter((item) => item.status === searchForm.status)
    // }

    tableData.value = data
    loading.value = false
  }, 300)
}

// 搜索
const handleSearch = () => {
  queryPositionList()
}

// 重置
const resetSearch = () => {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = null
  queryPositionList()
}

// 新增/修改岗位
function addEditPosition(row?: any) {
  currentPositionId.value = row ? row.id : undefined
  dialogVisible.value = true
}

// 模拟导入导出
const handleImport = () => {
  ElMessage.info('触发导入功能')
}
const handleExport = () => {
  ElMessage.success('触发导出功能')
}

// 删除岗位
function handleDelete(row: any) {
  const hasChildren = row.children && row.children.length > 0
  const msg = hasChildren
    ? `确定要删除岗位【${row.name}】吗？\n注意：该岗位下存在子岗位（或关联职级），删除后将一并移除！`
    : `确定要删除岗位【${row.name}】吗？`

  ElMessageBox.confirm(msg, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deletePosition(row.id)
    })
    .catch(() => {})
}

// 删除请求模拟
function deletePosition(id: string) {
  // 调用后端 API
  ElMessage.success('删除成功')
  queryPositionList()
}

// 状态切换
function handleStatusChange(row: any) {
  const text = row.status === 1 ? '启用' : '停用'
  ElMessage.success(`已${text}岗位：${row.name}`)
  // 调用后端 API 更新状态
  // updateStatusApi(row.id, row.status)
}

// 加载数据
onMounted(() => {
  queryPositionList()
})
</script>

<style scoped>
.position-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.search-card {
  margin-bottom: 16px;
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
  margin-bottom: 16px;
}

:deep(.table-content) {
  --el-table-border-color: #d3d3d3;
  border: 1px solid #d3d3d3;
  border-bottom: none !important;
  width: 100%;
  /* 自适应高度 */
  height: calc(100% - 32px - 10px);
}

/* 树形表格微调 */
:deep(.el-table__expand-icon) {
  font-size: 14px;
}
</style>
