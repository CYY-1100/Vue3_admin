<template>
  <div class="log-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="操作模块:">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入操作模块"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="操作人员:">
          <el-input
            v-model="searchForm.operName"
            placeholder="请输入操作人员"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态：">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="成功" :value="1" />
            <el-option label="失败" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作时间:">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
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
          <!-- 日志通常不允许随意删除单条，只提供导出或清空 -->
          <el-button type="warning" size="small" plain @click="handleExport"> 导出 </el-button>
          <!-- <el-button type="danger" size="small" plain @click="handleClean">
            <el-icon style="margin-right: 4px"><Delete /></el-icon>清空
          </el-button> -->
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
        ref="logTableRef"
        :data="tableData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
      >
        <el-table-column v-if="isColumnVisible('logId')" prop="logId" label="日志编号" width="100" />
        <el-table-column v-if="isColumnVisible('title')" prop="title" label="操作模块" min-width="150" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('businessType')" prop="businessType" label="业务类型" width="100" align="center">
          <template #default="scope">
            <el-tag size="small">{{ getBusinessTypeText(scope.row.businessType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('method')" prop="method" label="请求方式" width="90" align="center">
          <template #default="scope">
            <el-tag size="small" :type="getRequestMethodType(scope.row.requestMethod)">
              {{ scope.row.requestMethod }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('operName')" prop="operName" label="操作人员" width="120" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('deptName')" prop="deptName" label="部门名称" width="120" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('operIp')" prop="operIp" label="主机地址" width="140" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('operTime')" prop="operTime" label="操作时间" width="160" sortable />

        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleDetail(scope.row)">
              详细
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="queryLogList"
          @current-change="queryLogList"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="操作日志详细" width="800px" append-to-body>
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="日志编号">{{ currentRow.logId }}</el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ currentRow.title }}</el-descriptions-item>
        <el-descriptions-item label="业务类型">{{
          getBusinessTypeText(currentRow.businessType)
        }}</el-descriptions-item>
        <el-descriptions-item label="请求方式">{{ currentRow.requestMethod }}</el-descriptions-item>
        <el-descriptions-item label="操作人员">{{ currentRow.operName }}</el-descriptions-item>
        <el-descriptions-item label="部门名称">{{ currentRow.deptName }}</el-descriptions-item>
        <el-descriptions-item label="请求 URL" :span="2">{{
          currentRow.operUrl
        }}</el-descriptions-item>
        <el-descriptions-item label="主机地址">{{ currentRow.operIp }}</el-descriptions-item>
        <el-descriptions-item label="操作地点">{{ currentRow.operLocation }}</el-descriptions-item>
        <el-descriptions-item label="状态" :span="2">
          <el-tag :type="currentRow.status === 1 ? 'success' : 'danger'">
            {{ currentRow.status === 1 ? '成功' : '失败' }}
          </el-tag>
        </el-descriptions-item>

        <!-- 请求参数 -->
        <el-descriptions-item label="请求参数" :span="2">
          <pre class="code-block">{{ formatJson(currentRow.operParam) }}</pre>
        </el-descriptions-item>

        <!-- 返回结果 -->
        <el-descriptions-item label="返回结果" :span="2">
          <pre class="code-block">{{ formatJson(currentRow.jsonResult) }}</pre>
        </el-descriptions-item>

        <!-- 错误信息 (仅失败时显示) -->
        <el-descriptions-item v-if="currentRow.status === 0" label="错误消息" :span="2">
          <pre class="code-block error-text">{{ currentRow.errorMsg }}</pre>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Download, Delete, Setting } from '@element-plus/icons-vue'

// --- 模拟数据 ---
const mockData = Array.from({ length: 30 }).map((_, index) => ({
  logId: 1000 + index,
  title: index % 3 === 0 ? '用户管理' : index % 3 === 1 ? '角色管理' : '菜单管理',
  businessType: index % 5, // 0-其他，1-新增，2-修改，3-删除，4-导出
  method: index % 2 === 0 ? 'POST' : 'GET',
  requestMethod: index % 2 === 0 ? 'POST' : 'GET',
  operName: ['admin', 'zhangsan', 'lisi'][index % 3],
  deptName: ['研发部', '市场部', '财务部'][index % 3],
  operIp: `192.168.1.${100 + index}`,
  operLocation: '内网IP',
  status: index % 7 === 0 ? 0 : 1, // 少量失败
  operUrl: '/system/user/list',
  operParam: JSON.stringify({ pageNum: 1, pageSize: 10, username: 'test' }),
  jsonResult: JSON.stringify({ code: 200, msg: '操作成功', data: [] }),
  errorMsg: index % 7 === 0 ? 'java.lang.NullPointerException: null' : '',
  operTime: new Date(Date.now() - index * 3600000).toLocaleString(),
}))

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const detailVisible = ref(false)
const currentRow = ref<any>(null)

const searchForm = reactive({
  title: '',
  operName: '',
  status: null as number | null,
})

const dateRange = ref<[string, string] | null>(null)

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

const tableData = ref<any[]>([])
const logTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'logId', label: '日志编号' },
  { prop: 'title', label: '操作模块' },
  { prop: 'businessType', label: '业务类型' },
  { prop: 'method', label: '请求方式' },
  { prop: 'operName', label: '操作人员' },
  { prop: 'deptName', label: '部门名称' },
  { prop: 'operIp', label: '主机地址' },
  { prop: 'status', label: '状态' },
  { prop: 'operTime', label: '操作时间' },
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

// --- 辅助函数 ---
const getBusinessTypeText = (type: number) => {
  const map: Record<number, string> = {
    0: '其他',
    1: '新增',
    2: '修改',
    3: '删除',
    4: '导出',
    5: '导入',
  }
  return map[type] || '其他'
}

const getRequestMethodType = (method: string) => {
  if (!method) return 'info'
  const m = method.toUpperCase()
  if (m === 'GET') return 'success'
  if (m === 'POST') return 'warning'
  if (m === 'PUT') return 'primary'
  if (m === 'DELETE') return 'danger'
  return 'info'
}

const formatJson = (jsonStr: string) => {
  if (!jsonStr) return ''
  try {
    return JSON.stringify(JSON.parse(jsonStr), null, 2)
  } catch {
    return jsonStr
  }
}

// --- 方法定义 ---

// 加载数据
const queryLogList = () => {
  loading.value = true
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockData))

    // 前端模拟过滤
    if (searchForm.title) {
      data = data.filter((item: any) => item.title.includes(searchForm.title))
    }
    if (searchForm.operName) {
      data = data.filter((item: any) => item.operName.includes(searchForm.operName))
    }
    if (searchForm.status !== null && searchForm.status !== undefined) {
      data = data.filter((item: any) => item.status === searchForm.status)
    }
    // 这里可以添加日期范围过滤逻辑

    pagination.total = data.length
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    tableData.value = data.slice(start, end)

    loading.value = false
  }, 500)
}

const handleSearch = () => {
  pagination.currentPage = 1
  queryLogList()
}

const resetSearch = () => {
  searchForm.title = ''
  searchForm.operName = ''
  searchForm.status = null
  dateRange.value = null
  handleSearch()
}

// 查看详情
const handleDetail = (row: any) => {
  currentRow.value = row
  detailVisible.value = true
}

// 导出
const handleExport = () => {
  ElMessage.info('正在生成 Excel 文件，请稍候...')
  // 实际调用后端导出接口
}

// 清空日志
const handleClean = () => {
  ElMessageBox.confirm('确定要清空所有操作日志吗？此操作不可恢复！', '警告', {
    confirmButtonText: '确定清空',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      ElMessage.success('清空成功')
      queryLogList()
    })
    .catch(() => {})
}

onMounted(() => {
  queryLogList()
})
</script>

<style scoped>
.log-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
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
  overflow: hidden;
}

.table-header {
  margin-bottom: 16px;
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
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

/* 代码块样式 */
.code-block {
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
  margin: 0;
  font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace;
  font-size: 12px;
  color: #303133;
  max-height: 300px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.error-text {
  color: #f56c6c;
  background-color: #fef0f0;
  border-color: #fde2e2;
}

:deep(.el-descriptions__label) {
  width: 120px;
  font-weight: bold;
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
