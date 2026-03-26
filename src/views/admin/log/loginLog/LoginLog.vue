<template>
  <div class="login-log-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户账号:">
          <el-input
            v-model="searchForm.userName"
            placeholder="请输入用户账号"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="IP 地址:">
          <el-input
            v-model="searchForm.ipaddr"
            placeholder="请输入 IP 地址"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态：">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="成功" :value="0" />
            <el-option label="失败" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="登录时间:">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD HH:mm:ss"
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
          <el-button type="warning" size="small" plain @click="handleExport"> 导出 </el-button>
          <el-button
            type="danger"
            size="small"
            plain
            :disabled="multipleSelection.length === 0"
            @click="handleBatchDelete"
          >
            批量删除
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
        ref="logTableRef"
        :data="tableData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />

        <el-table-column v-if="isColumnVisible('infoId')" prop="infoId" label="访问编号" width="100" />
        <el-table-column v-if="isColumnVisible('userName')" prop="userName" label="用户账号" min-width="120" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('status')" prop="status" label="登录状态" width="90" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 0 ? 'success' : 'danger'">
              {{ scope.row.status === 0 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('ipaddr')" prop="ipaddr" label="登录 IP" width="140" show-overflow-tooltip />
        <el-table-column
          v-if="isColumnVisible('loginLocation')"
          prop="loginLocation"
          label="登录地点"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column v-if="isColumnVisible('browser')" prop="browser" label="浏览器" min-width="120" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('os')" prop="os" label="操作系统" min-width="120" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('msg')" prop="msg" label="提示消息" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <span :style="{ color: scope.row.status === 0 ? '#67c23a' : '#f56c6c' }">
              {{ scope.row.msg }}
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('loginTime')" prop="loginTime" label="登录时间" width="160" sortable />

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
    <el-dialog v-model="detailVisible" title="登录日志详细" width="600px" append-to-body>
      <el-descriptions :column="1" border v-if="currentRow">
        <el-descriptions-item label="访问编号">{{ currentRow.infoId }}</el-descriptions-item>
        <el-descriptions-item label="用户账号">{{ currentRow.userName }}</el-descriptions-item>
        <el-descriptions-item label="登录状态">
          <el-tag :type="currentRow.status === 0 ? 'success' : 'danger'">
            {{ currentRow.status === 0 ? '成功' : '失败' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="提示消息">{{ currentRow.msg }}</el-descriptions-item>
        <el-descriptions-item label="登录 IP">{{ currentRow.ipaddr }}</el-descriptions-item>
        <el-descriptions-item label="登录地点">{{ currentRow.loginLocation }}</el-descriptions-item>
        <el-descriptions-item label="浏览器">{{ currentRow.browser }}</el-descriptions-item>
        <el-descriptions-item label="操作系统">{{ currentRow.os }}</el-descriptions-item>
        <el-descriptions-item label="登录时间">{{ currentRow.loginTime }}</el-descriptions-item>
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

// --- 模拟数据生成器 ---
const browsers = ['Chrome 120', 'Firefox 115', 'Safari 17', 'Edge 120']
const osList = ['Windows 10', 'Windows 11', 'macOS Sonoma', 'Ubuntu 22.04']
const locations = ['内网 IP', '中国 北京', '中国 上海', '中国 深圳', '美国 纽约']
const failMsgs = ['密码错误', '账号已锁定', '验证码过期', '账号不存在']

const mockData = Array.from({ length: 40 }).map((_, index) => {
  const isSuccess = index % 5 !== 0 // 80% 成功
  return {
    infoId: 5000 + index,
    userName: ['admin', 'zhangsan', 'lisi', 'wangwu', 'test'][index % 5],
    status: isSuccess ? 0 : 1,
    ipaddr: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    loginLocation: locations[index % locations.length],
    browser: browsers[index % browsers.length],
    os: osList[index % osList.length],
    msg: isSuccess ? '登录成功' : failMsgs[index % failMsgs.length],
    loginTime: new Date(Date.now() - index * 1800000).toLocaleString(),
  }
})

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const detailVisible = ref(false)
const currentRow = ref<any>(null)
const multipleSelection = ref<any[]>([])

const searchForm = reactive({
  userName: '',
  ipaddr: '',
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
  { prop: 'infoId', label: '访问编号' },
  { prop: 'userName', label: '用户账号' },
  { prop: 'status', label: '登录状态' },
  { prop: 'ipaddr', label: '登录IP' },
  { prop: 'loginLocation', label: '登录地点' },
  { prop: 'browser', label: '浏览器' },
  { prop: 'os', label: '操作系统' },
  { prop: 'msg', label: '提示消息' },
  { prop: 'loginTime', label: '登录时间' },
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

// 加载数据
const queryLogList = () => {
  loading.value = true
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockData))

    // 前端模拟过滤
    if (searchForm.userName) {
      data = data.filter((item: any) => item.userName.includes(searchForm.userName))
    }
    if (searchForm.ipaddr) {
      data = data.filter((item: any) => item.ipaddr.includes(searchForm.ipaddr))
    }
    if (searchForm.status !== null && searchForm.status !== undefined) {
      data = data.filter((item: any) => item.status === searchForm.status)
    }
    // 日期范围过滤逻辑略...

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
  searchForm.userName = ''
  searchForm.ipaddr = ''
  searchForm.status = null
  dateRange.value = null
  handleSearch()
}

// 多选变化
const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection
}

// 查看详情
const handleDetail = (row: any) => {
  currentRow.value = row
  detailVisible.value = true
}

// 导出
const handleExport = () => {
  ElMessage.info('正在生成登录日志 Excel 文件...')
  // 实际调用后端导出接口
}

// 批量删除
const handleBatchDelete = () => {
  const ids = multipleSelection.value.map((item) => item.infoId).join(',')
  ElMessageBox.confirm(
    `确定要删除选中的 ${multipleSelection.value.length} 条登录日志吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  )
    .then(() => {
      ElMessage.success('删除成功')
      queryLogList()
    })
    .catch(() => {})
}

// 清空日志
const handleClean = () => {
  ElMessageBox.confirm('确定要清空所有登录日志吗？此操作不可恢复！', '警告', {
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
.login-log-container {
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

:deep(.el-descriptions__label) {
  width: 100px;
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
