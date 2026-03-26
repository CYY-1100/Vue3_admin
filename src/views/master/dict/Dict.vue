<template>
  <div class="dict-container">
    <!-- 字典类型列表 (isDataList为false时显示) -->
    <template v-if="!isDataList">
      <!-- 搜索区域 -->
      <el-card shadow="never" class="search-card" v-show="isShowSearch">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="字典名称:">
            <el-input
              v-model="searchForm.dictName"
              placeholder="请输入字典名称"
              clearable
              @keyup.enter="handleSearch"
            />
          </el-form-item>

          <el-form-item label="字典类型:">
            <el-input
              v-model="searchForm.dictType"
              placeholder="请输入字典类型"
              clearable
              @keyup.enter="handleSearch"
            />
          </el-form-item>

          <el-form-item label="状态：">
            <el-select
              v-model="searchForm.status"
              placeholder="全部"
              clearable
              style="width: 120px"
            >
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
            <el-button type="primary" size="small" @click="handleAddEditType()"> 新增 </el-button>
            <el-button
              type="danger"
              size="small"
              plain
              :disabled="multipleSelection.length === 0"
              @click="handleBatchDeleteType"
              >批量删除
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
          ref="dictTableRef"
          :data="tableData"
          v-loading="loading"
          :stripe="true"
          class="table-content"
          highlight-current-row
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" align="center" />

          <el-table-column v-if="isColumnVisible('dictName')" prop="dictName" label="字典名称" min-width="150" show-overflow-tooltip />
          <el-table-column v-if="isColumnVisible('dictType')" prop="dictType" label="字典类型" min-width="150" show-overflow-tooltip />
          <el-table-column v-if="isColumnVisible('remark')" prop="remark" label="备注" min-width="200" show-overflow-tooltip />

          <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" width="80" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
                {{ scope.row.status === 1 ? '正常' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="createTime" label="创建时间" width="160" />

          <el-table-column label="操作" width="240" fixed="right">
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleManageData(scope.row)">
                管理数据
              </el-button>
              <el-button link type="primary" size="small" @click="handleAddEditType(scope.row)">
                编辑
              </el-button>
              <el-button link type="danger" size="small" @click="handleDeleteType(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>

    <!-- 字典数据列表 (isDataList为true时显示) -->
    <template v-else>
      <el-card shadow="never" class="table-card">
        <!-- 功能区 -->
        <el-row justify="space-between" class="table-header">
          <span>
            <el-icon @click="goBackToList" class="back-icon"><ArrowLeft /></el-icon>
            <span class="current-dict-type"
              >当前字典类型: <strong>{{ currentDictType }}</strong></span
            >
          </span>
          
          <span>
            <el-button type="primary" size="small" @click="handleAddEditData()"> 新增数据 </el-button>
          <el-popover placement="bottom-end" :width="200" trigger="click">
            <template #reference>
              <el-button type="info" size="small">
                <el-icon><Setting /></el-icon>

              </el-button>
            </template>
            <div class="column-settings">
              <div class="column-settings-header">
                <el-checkbox v-model="checkAllDataColumns" @change="handleCheckAllDataColumns">全选</el-checkbox>
              </div>
              <el-checkbox-group v-model="visibleDataColumns">
                <div v-for="col in dataColumns" :key="col.prop" class="column-item">
                  <el-checkbox :value="col.prop">{{ col.label }}</el-checkbox>
                </div>
              </el-checkbox-group>
            </div>
          </el-popover>
          </span>
        </el-row>

        <!-- 数据表格 -->
        <el-table
          ref="dictDataTableRef"
          :data="dictDataList"
          v-loading="dataLoading"
          :stripe="true"
          class="table-content"
          row-key="id"
        >
          <el-table-column prop="dictLabel" v-if="isDataColumnVisible('dictLabel')" label="数据标签" min-width="150" />
          <el-table-column prop="dictValue" v-if="isDataColumnVisible('dictValue')" label="数据键值" min-width="150" />
          <el-table-column prop="cssClass" v-if="isDataColumnVisible('cssClass')" label="样式属性" width="120" />
          <el-table-column prop="listClass" v-if="isDataColumnVisible('listClass')" label="回显样式" width="120">
            <template #default="scope">
              <el-tag :type="getListClassType(scope.row.listClass)" size="small">
                {{ scope.row.listClass || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="isDefault" v-if="isDataColumnVisible('isDefault')" label="是否默认" width="100" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.isDefault === 'Y' ? 'success' : 'info'" size="small">
                {{ scope.row.isDefault === 'Y' ? '是' : '否' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" v-if="isDataColumnVisible('status')" label="状态" width="80" align="center">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
                {{ scope.row.status === 1 ? '正常' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" v-if="isDataColumnVisible('remark')" label="备注" min-width="150" />
          <el-table-column prop="createTime" v-if="isDataColumnVisible('createTime')" label="创建时间" width="160" />

          <el-table-column label="操作" width="240" fixed="right">
            <template #default="scope">
              <el-button link type="primary" size="small" @click="handleAddEditData(scope.row)">
                编辑
              </el-button>
              <el-button link type="danger" size="small" @click="handleDeleteData(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { ArrowLeft, Setting } from '@element-plus/icons-vue'
// import DictTypeAddEdit from './components/DictTypeAddEdit.vue'
// import DictDataAddEdit from './components/DictDataAddEdit.vue'

const router = useRouter()

// --- 模拟数据 ---
const mockTypeData = [
  {
    id: 1,
    dictName: '用户性别',
    dictType: 'sys_user_sex',
    status: 1,
    remark: '用户性别选择',
    createTime: '2026-01-01 08:00:00',
  },
  {
    id: 2,
    dictName: '系统开关',
    dictType: 'sys_switch',
    status: 1,
    remark: '系统功能开关',
    createTime: '2026-02-10 09:30:00',
  },
  {
    id: 3,
    dictName: '通知类型',
    dictType: 'sys_notice_type',
    status: 0,
    remark: '站内信、邮件等通知类型',
    createTime: '2026-03-05 14:20:00',
  },
]

const mockDataTypeMap: Record<number, any[]> = {
  1: [
    // sys_user_sex 的数据
    {
      id: 1,
      dictLabel: '男',
      dictValue: '0',
      cssClass: '',
      listClass: 'primary',
      isDefault: 'N',
      status: 1,
      remark: '男性',
      createTime: '2026-01-01 08:00:00',
    },
    {
      id: 2,
      dictLabel: '女',
      dictValue: '1',
      cssClass: '',
      listClass: 'danger',
      isDefault: 'N',
      status: 1,
      remark: '女性',
      createTime: '2026-01-01 08:00:00',
    },
    {
      id: 3,
      dictLabel: '未知',
      dictValue: '2',
      cssClass: '',
      listClass: 'info',
      isDefault: 'Y',
      status: 1,
      remark: '未知性别',
      createTime: '2026-01-01 08:00:00',
    },
  ],
  2: [
    // sys_switch 的数据
    {
      id: 4,
      dictLabel: '开启',
      dictValue: 'true',
      cssClass: '',
      listClass: 'success',
      isDefault: 'Y',
      status: 1,
      remark: '功能开启',
      createTime: '2026-02-10 09:30:00',
    },
    {
      id: 5,
      dictLabel: '关闭',
      dictValue: 'false',
      cssClass: '',
      listClass: 'warning',
      isDefault: 'N',
      status: 1,
      remark: '功能关闭',
      createTime: '2026-02-10 09:30:00',
    },
  ],
  3: [
    // sys_notice_type 的数据
    {
      id: 6,
      dictLabel: '通知',
      dictValue: '1',
      cssClass: '',
      listClass: 'primary',
      isDefault: 'N',
      status: 1,
      remark: '一般通知',
      createTime: '2026-03-05 14:20:00',
    },
    {
      id: 7,
      dictLabel: '公告',
      dictValue: '2',
      cssClass: '',
      listClass: 'warning',
      isDefault: 'Y',
      status: 0,
      remark: '系统公告',
      createTime: '2026-03-05 14:20:00',
    },
  ],
}

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const dataLoading = ref(false)
const dialogVisible = ref(false)
const currentDictTypeId = ref<number>(0)
const currentDictType = ref('')
const isDataList = ref(false) // 控制显示类型列表还是数据列表

const multipleSelection = ref<any[]>([])

const searchForm = reactive({
  dictName: '',
  dictType: '',
  status: null as number | null,
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

// 表格数据
const tableData = ref<any[]>([])
const dictDataList = ref<any[]>([])
const dictTableRef = ref<typeof ElTable | null>(null)
const dictDataTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'dictName', label: '字典名称' },
  { prop: 'dictType', label: '字典类型' },
  { prop: 'remark', label: '备注' },
  { prop: 'status', label: '状态' },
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


const dataColumns = [
  { prop: 'dictLabel', label: '数据标签' },
  { prop: 'dictValue', label: '数据键值' },
  { prop: 'cssClass', label: '样式属性' },
  { prop: 'listClass', label: '回显样式' },
  { prop: 'isDefault', label: '是否默认' },
  { prop: 'status', label: '状态' },
  { prop: 'remark', label: '备注' },
  { prop: 'createTime', label: '创建时间' },
]

const visibleDataColumns = ref(dataColumns.map(col => col.prop))
const checkAllDataColumns = computed({
  get: () => visibleDataColumns.value.length === dataColumns.length,
  set: (val: boolean) => {
    visibleDataColumns.value = val ? dataColumns.map(col => col.prop) : []
  }
})

const handleCheckAllDataColumns = (val: boolean) => {
  visibleDataColumns.value = val ? dataColumns.map(col => col.prop) : []
}

const isDataColumnVisible = (prop: string) => visibleDataColumns.value.includes(prop)

// --- 计算属性 ---
const getListClassType = computed(() => {
  return (listClass: string) => {
    const map: Record<string, '' | 'success' | 'warning' | 'info' | 'danger'> = {
      success: 'success',
      info: 'info',
      warning: 'warning',
      danger: 'danger',
    }
    return map[listClass] || 'info'
  }
})

// --- 方法定义 ---

// 返回字典类型列表
function goBackToList() {
  isDataList.value = false
  currentDictTypeId.value = 0
  currentDictType.value = ''
  queryDictTypeList()
}

// 加载字典类型列表
const queryDictTypeList = () => {
  loading.value = true
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockTypeData))

    if (searchForm.dictName) {
      data = data.filter((item: any) => item.dictName.includes(searchForm.dictName))
    }
    if (searchForm.dictType) {
      data = data.filter((item: any) => item.dictType.includes(searchForm.dictType))
    }
    if (searchForm.status !== null && searchForm.status !== undefined) {
      data = data.filter((item: any) => item.status === searchForm.status)
    }

    pagination.total = data.length
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    tableData.value = data.slice(start, end)
    loading.value = false
  }, 500)
}

// 加载字典数据列表
const queryDictDataList = (typeId: number) => {
  dataLoading.value = true
  setTimeout(() => {
    dictDataList.value = mockDataTypeMap[typeId] || []
    dataLoading.value = false
  }, 500)
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  queryDictTypeList()
}

// 重置
const resetSearch = () => {
  searchForm.dictName = ''
  searchForm.dictType = ''
  searchForm.status = null
  handleSearch()
}

// 多选变化
const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection
}

// 管理字典数据
function handleManageData(row: any) {
  currentDictTypeId.value = row.id
  currentDictType.value = row.dictType
  isDataList.value = true
  queryDictDataList(row.id)
}

// 新增/修改字典类型
function handleAddEditType(row?: any) {
  currentDictTypeId.value = row ? row.id : 0
  dialogVisible.value = true
  // load DictTypeAddEdit component logic here
}

// 新增/修改字典数据
function handleAddEditData(row?: any) {
  // Pass the current type ID to the data edit component
  const data = row
    ? { ...row, dictType: currentDictType.value }
    : { dictType: currentDictType.value }
  // load DictDataAddEdit component logic here with `data` and `currentDictTypeId.value`
  console.log('Open DictDataAddEdit for type:', currentDictType.value, 'with data:', data)
}

// 删除字典类型
function handleDeleteType(row: any) {
  ElMessageBox.confirm(`确定要删除字典类型【${row.dictName}】及其所有数据吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteDictType(row.id)
    })
    .catch(() => {})
}

// 删除字典数据
function handleDeleteData(row: any) {
  ElMessageBox.confirm(`确定要删除数据【${row.dictLabel}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // Simulate API call to delete data
      const dataList = mockDataTypeMap[currentDictTypeId.value]
      queryDictDataList(currentDictTypeId.value) // Refresh the list
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

// 批量删除字典类型
function handleBatchDeleteType() {
  if (multipleSelection.value.length === 0) return
  const names = multipleSelection.value.map((item) => item.dictName).join(', ')
  ElMessageBox.confirm(
    `确定要删除选中的 ${multipleSelection.value.length} 个字典类型及其所有数据吗？【${names}】`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  )
    .then(() => {
      const ids = multipleSelection.value.map((item) => item.id)
      deleteDictType(ids.join(','))
    })
    .catch(() => {})
}

function deleteDictType(ids: string) {
  // Simulate API call to delete types
  const idArray = ids.split(',').map(Number)
  idArray.forEach((id) => {
    delete mockDataTypeMap[id] // Delete associated data
  })
  mockTypeData.splice(
    0,
    mockTypeData.length,
    ...mockTypeData.filter((item) => !idArray.includes(item.id)),
  )

  if (isDataList.value) {
    goBackToList() // If currently on data list page, go back to type list
  } else {
    queryDictTypeList() // Otherwise, just refresh the type list
  }
  ElMessage.success('删除成功')
}

onMounted(() => {
  queryDictTypeList()
})
</script>

<style scoped>
.dict-container {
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

.current-dict-type {
  font-size: 16px;
  color: #606266;
}

.back-icon {
  cursor: pointer;
  margin-right: 10px;
  font-size: 18px;
  vertical-align: middle;
  color: #409eff;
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
