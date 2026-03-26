<template>
  <div class="config-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="参数名称:">
          <el-input
            v-model="searchForm.configName"
            placeholder="请输入参数名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="参数键名:">
          <el-input
            v-model="searchForm.configKey"
            placeholder="请输入参数键名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="系统内置：">
          <el-select
            v-model="searchForm.configType"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="是" value="Y" />
            <el-option label="否" value="N" />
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
          <el-button type="primary" size="small" @click="handleAddEdit()"> 新增 </el-button>
          <el-button
            type="danger"
            size="small"
            plain
            :disabled="multipleSelection.length === 0"
            @click="handleBatchDelete"
            >批量删除
          </el-button>
          <el-button type="warning" size="small" plain @click="handleRefreshCache"
            >刷新缓存
          </el-button>
        </span>

        <span>
          <el-button type="info" size="small" @click="isShowSearch = !isShowSearch">
            {{ isShowSearch ? '隐藏搜索' : '显示搜索' }}
          </el-button>
          <el-popover placement="bottom-end" :width="200" trigger="click">
            <template #reference>
              <el-button type="info" size="small">
                <el-icon><Setting /></el-icon>

              </el-button>
            </template>
            <div class="column-settings">
              <div class="column-settings-header">
                <el-checkbox v-model="checkAllColumns" @change="handleCheckAll">全选</el-checkbox>
              </div>
              <el-checkbox-group v-model="visibleColumns">
                <div v-for="col in allColumns" :key="col.prop" class="column-item">
                  <el-checkbox :value="col.prop">{{ col.label }}</el-checkbox>
                </div>
              </el-checkbox-group>
            </div>
          </el-popover>
        </span>
      </el-row>

      <!-- 表格 -->
      <el-table
        ref="configTableRef"
        :data="tableData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />

        <el-table-column v-if="isColumnVisible('configName')" prop="configName" label="参数名称" min-width="150" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('configKey')" prop="configKey" label="参数键名" min-width="180" show-overflow-tooltip />
        <el-table-column
          v-if="isColumnVisible('configValue')"
          prop="configValue"
          label="参数键值"
          min-width="200"
          show-overflow-tooltip
        />

        <el-table-column v-if="isColumnVisible('configType')" prop="configType" label="系统内置" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.configType === 'Y' ? 'danger' : 'success'" size="small">
              {{ scope.row.configType === 'Y' ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
              {{ scope.row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('remark')" prop="remark" label="备注" min-width="150" show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" width="160" />

        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleAddEdit(scope.row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 (模拟) -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="queryConfigList"
          @current-change="queryConfigList"
        />
      </div>
    </el-card>

    <!-- 新增、编辑对话框 -->
    <!-- <ConfigAddEdit
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :configId="currentConfigId"
      @closeDialog="closeDialog"
      @success="queryConfigList"
    /> -->
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
// import ConfigAddEdit from './components/ConfigAddEdit.vue'

// --- 模拟数据 ---
const mockData = [
  {
    id: 1,
    configName: '系统名称',
    configKey: 'sys.name',
    configValue: '我的管理系统',
    configType: 'Y', // Y-是系统内置，N-非系统内置
    status: 1,
    remark: '系统首页显示的名称',
    createTime: '2026-01-01 08:00:00',
  },
  {
    id: 2,
    configName: '系统版本',
    configKey: 'sys.version',
    configValue: 'V1.0.0',
    configType: 'Y',
    status: 1,
    remark: '系统当前版本号',
    createTime: '2026-01-01 08:00:00',
  },
  {
    id: 3,
    configName: '版权信息',
    configKey: 'sys.copyright',
    configValue: '© 2026 MyCompany All Rights Reserved.',
    configType: 'N',
    status: 1,
    remark: '系统底部显示的版权信息',
    createTime: '2026-02-15 10:00:00',
  },
  {
    id: 4,
    configName: '上传文件大小限制',
    configKey: 'sys.file.maxSize',
    configValue: '10',
    configType: 'Y',
    status: 0, // 停用
    remark: '单位MB',
    createTime: '2026-03-10 15:30:00',
  },
  {
    id: 5,
    configName: '登录验证码开关',
    configKey: 'sys.login.captcha',
    configValue: 'true',
    configType: 'Y',
    status: 1,
    remark: '是否开启登录验证码',
    createTime: '2026-03-01 09:00:00',
  },
]

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const dialogVisible = ref(false)
const currentConfigId = ref<number>(0)
const multipleSelection = ref<any[]>([])

const searchForm = reactive({
  configName: '',
  configKey: '',
  configType: null as string | null,
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

// 表格数据
const tableData = ref<any[]>([])
const configTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'configName', label: '参数名称' },
  { prop: 'configKey', label: '参数键名' },
  { prop: 'configValue', label: '参数键值' },
  { prop: 'configType', label: '系统内置' },
  { prop: 'status', label: '状态' },
  { prop: 'remark', label: '备注' },
  { prop: 'createTime', label: '创建时间' },
]

const visibleColumns = ref(allColumns.map(col => col.prop))
const checkAllColumns = computed({
  get: () => visibleColumns.value.length === allColumns.length,
  set: (val: boolean) => {
    visibleColumns.value = val ? allColumns.map(col => col.prop) : []
  }
})

const handleCheckAll = (val: boolean) => {
  visibleColumns.value = val ? allColumns.map(col => col.prop) : []
}

const isColumnVisible = (prop: string) => visibleColumns.value.includes(prop)

// --- 方法定义 ---

function closeDialog() {
  dialogVisible.value = false
}

// 加载数据
const queryConfigList = () => {
  loading.value = true
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockData))

    if (searchForm.configName) {
      data = data.filter((item: any) => item.configName.includes(searchForm.configName))
    }
    if (searchForm.configKey) {
      data = data.filter((item: any) => item.configKey.includes(searchForm.configKey))
    }
    if (searchForm.configType) {
      data = data.filter((item: any) => item.configType === searchForm.configType)
    }

    pagination.total = data.length
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    tableData.value = data.slice(start, end)

    loading.value = false
  }, 500)
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  queryConfigList()
}

// 重置
const resetSearch = () => {
  searchForm.configName = ''
  searchForm.configKey = ''
  searchForm.configType = null
  handleSearch()
}

// 多选变化
const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection
}

// 新增/修改参数
function handleAddEdit(row?: any) {
  currentConfigId.value = row ? row.id : 0
  dialogVisible.value = true
  // Load your ConfigAddEdit component here
  console.log('Open Config Add/Edit Dialog', row)
}

// 删除参数
function handleDelete(row: any) {
  ElMessageBox.confirm(`确定要删除参数【${row.configName}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteConfig(row.id)
    })
    .catch(() => {})
}

// 批量删除
function handleBatchDelete() {
  if (multipleSelection.value.length === 0) return
  const names = multipleSelection.value.map((item) => item.configName).join(', ')
  ElMessageBox.confirm(
    `确定要删除选中的 ${multipleSelection.value.length} 个参数吗？【${names}】`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  )
    .then(() => {
      const ids = multipleSelection.value.map((item) => item.id).join(',')
      deleteConfig(ids)
    })
    .catch(() => {})
}

// 刷新缓存
function handleRefreshCache() {
  ElMessage.info('刷新缓存功能待实现')
  // Call your API to refresh cache
}

function deleteConfig(ids: string) {
  // Simulate API call to delete
  const idArray = ids.split(',').map(Number)
  mockData.splice(0, mockData.length, ...mockData.filter((item) => !idArray.includes(item.id)))
  queryConfigList()
  ElMessage.success('删除成功')
}

onMounted(() => {
  queryConfigList()
})
</script>

<style scoped>
.config-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
}

.search-card {
  margin-bottom: 15px;
}

.search-form .el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}

.table-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.table-header {
  margin-bottom: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.table-content) {
  --el-table-border-color: #d3d3d3;
  border: 1px solid #d3d3d3;
  border-bottom: none !important;
  width: 100%;
  flex: 1;
  overflow: auto;
}

.pagination-container {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}

.column-settings {
  max-height: 300px;
  overflow-y: auto;
}

.column-settings-header {
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
  margin-bottom: 10px;
}

.column-item {
  padding: 6px 0;
}
</style>
