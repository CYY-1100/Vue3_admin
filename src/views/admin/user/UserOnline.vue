<template>
  <div class="online-user-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名称:">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="手机号码:">
          <el-input
            v-model="searchForm.phonenumber"
            placeholder="请输入手机号码"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="登录终端:">
          <el-select v-model="searchForm.deviceType" placeholder="全部" clearable style="width: 120px">
            <el-option label="Web端" value="web" />
            <el-option label="移动端" value="mobile" />
            <el-option label="小程序" value="miniapp" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button @click="handleSearch" type="primary">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card shadow="never" class="table-card">
      <el-row justify="space-between" class="table-header">
        <span>
            
          <el-button type="warning" size="small" @click="queryUserList">
            刷新
          </el-button>
          <el-button
            type="danger"
            size="small"
            plain
            :disabled="multipleSelection.length === 0"
            @click="handleBatchKickout"
          >
            批量强退
          </el-button>
          <el-tag type="success" effect="plain" style="margin-left: 10px">
            当前在线人数：{{ pagination.total }}
          </el-tag>
        </span>

        <span>
          <el-button type="info" size="small" @click="isShowSearch = !isShowSearch">
            {{ isShowSearch ? '隐藏搜索' : '显示搜索' }}
          </el-button>
          <el-popover
            placement="bottom-end"
            :width="200"
            trigger="click"
          >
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

      <el-table
        ref="userTableRef"
        :data="tableData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />

        <el-table-column v-if="isColumnVisible('userInfo')" label="用户信息" min-width="200">
          <template #default="scope">
            <div style="display: flex; align-items: center">
              <el-avatar :size="35" :src="scope.row.avatar || defaultAvatar" style="margin-right: 10px">
                {{ scope.row.username.substring(0, 1) }}
              </el-avatar>
              <div style="display: flex; flex-direction: column">
                <span style="font-weight: bold">{{ scope.row.nickname }}</span>
                <span style="font-size: 12px; color: #999">{{ scope.row.username }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('deptName')" prop="deptName" label="所属部门" min-width="120" show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('loginInfo')" label="登录信息" min-width="180">
          <template #default="scope">
            <div style="font-size: 13px">
              <div>IP: {{ scope.row.ipaddr }}</div>
              <div style="color: #666; margin-top: 4px">{{ scope.row.loginLocation }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('device')" label="终端/浏览器" min-width="150">
          <template #default="scope">
            <div style="font-size: 13px">
              <el-tag size="small" :type="getDeviceTag(scope.row.deviceType)">
                {{ getDeviceLabel(scope.row.deviceType) }}
              </el-tag>
              <div style="margin-top: 4px; color: #666; font-size: 12px">
                {{ scope.row.browser }}
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('loginTime')" prop="loginTime" label="登录时间" width="160" />
        
        <el-table-column v-if="isColumnVisible('onlineTime')" label="在线时长" width="100" align="center">
           <template #default="scope">
             <span style="color: #67c23a; font-weight: bold">{{ scope.row.onlineTime }}</span>
           </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleViewDetail(scope.row)">
              详情
            </el-button>
            <el-button link type="danger" size="small" @click="handleKickout(scope.row)">
              强退
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="queryUserList"
          @current-change="queryUserList"
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="会话详情" width="500px">
      <el-descriptions :column="1" border v-if="currentRow">
        <el-descriptions-item label="用户名称">{{ currentRow.username }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ currentRow.nickname }}</el-descriptions-item>
        <el-descriptions-item label="登录IP">{{ currentRow.ipaddr }}</el-descriptions-item>
        <el-descriptions-item label="登录地点">{{ currentRow.loginLocation }}</el-descriptions-item>
        <el-descriptions-item label="终端类型">{{ getDeviceLabel(currentRow.deviceType) }}</el-descriptions-item>
        <el-descriptions-item label="浏览器">{{ currentRow.browser }}</el-descriptions-item>
        <el-descriptions-item label="操作系统">{{ currentRow.os }}</el-descriptions-item>
        <el-descriptions-item label="登录时间">{{ currentRow.loginTime }}</el-descriptions-item>
        <el-descriptions-item label="Token 标识">
          <el-tag size="small" type="info">{{ currentRow.tokenId?.substring(0, 20) }}...</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button type="danger" @click="handleKickout(currentRow); detailVisible = false">强制下线</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'

const defaultAvatar = 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'

// 模拟在线用户数据 (Session 数据)
const mockData = [
  {
    id: 'session_001',
    userId: 1,
    username: 'admin',
    nickname: '超级管理员',
    deptName: '研发部',
    phonenumber: '13800138000',
    avatar: '',
    ipaddr: '192.168.1.101',
    loginLocation: '内网 IP',
    deviceType: 'web',
    browser: 'Chrome 120.0',
    os: 'Windows 10',
    loginTime: '2026-03-24 08:30:00',
    tokenId: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    onlineTime: '1小时 15分'
  },
  {
    id: 'session_002',
    userId: 2,
    username: 'zhangsan',
    nickname: '张三',
    deptName: '市场部',
    phonenumber: '13912345678',
    avatar: '',
    ipaddr: '113.204.55.12',
    loginLocation: '北京市 朝阳区',
    deviceType: 'mobile',
    browser: 'Safari',
    os: 'iOS 17',
    loginTime: '2026-03-24 09:10:00',
    tokenId: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    onlineTime: '35分'
  },
  {
    id: 'session_003',
    userId: 3,
    username: 'lisi',
    nickname: '李四',
    deptName: '财务部',
    phonenumber: '13787654321',
    avatar: '',
    ipaddr: '183.12.99.21',
    loginLocation: '上海市 浦东新区',
    deviceType: 'web',
    browser: 'Edge 121.0',
    os: 'macOS',
    loginTime: '2026-03-24 09:40:00',
    tokenId: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    onlineTime: '5分'
  },
  {
    id: 'session_004',
    userId: 4,
    username: 'wangwu',
    nickname: '王五',
    deptName: '运维部',
    phonenumber: '13600001111',
    avatar: '',
    ipaddr: '125.33.22.11',
    loginLocation: '广州市 天河区',
    deviceType: 'miniapp',
    browser: 'WeChat',
    os: 'Android 14',
    loginTime: '2026-03-23 18:20:00',
    tokenId: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    onlineTime: '15小时 25分'
  },
]

const isShowSearch = ref(true)
const loading = ref(false)
const detailVisible = ref(false)
const currentRow = ref<any>(null)

const multipleSelection = ref<any[]>([])

const searchForm = reactive({
  username: '',
  phonenumber: '',
  deviceType: null as string | null,
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

const tableData = ref<any[]>([])
const userTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'userInfo', label: '用户信息' },
  { prop: 'deptName', label: '所属部门' },
  { prop: 'loginInfo', label: '登录信息' },
  { prop: 'device', label: '终端/浏览器' },
  { prop: 'loginTime', label: '登录时间' },
  { prop: 'onlineTime', label: '在线时长' },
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

// 工具函数：获取设备标签颜色
const getDeviceTag = (type: string) => {
  const map: Record<string, any> = {
    web: 'primary',
    mobile: 'success',
    miniapp: 'warning'
  }
  return map[type] || 'info'
}

// 工具函数：获取设备中文名称
const getDeviceLabel = (type: string) => {
  const map: Record<string, string> = {
    web: 'Web端',
    mobile: '移动端',
    miniapp: '小程序'
  }
  return map[type] || '未知'
}

const queryUserList = () => {
  loading.value = true
  // 模拟网络请求延迟
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockData))

    // 过滤逻辑
    if (searchForm.username) {
      data = data.filter((item: any) => 
        item.username.includes(searchForm.username) || 
        item.nickname.includes(searchForm.username)
      )
    }
    if (searchForm.phonenumber) {
      data = data.filter((item: any) => item.phonenumber.includes(searchForm.phonenumber))
    }
    if (searchForm.deviceType) {
      data = data.filter((item: any) => item.deviceType === searchForm.deviceType)
    }

    pagination.total = data.length
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    tableData.value = data.slice(start, end)

    loading.value = false
  }, 400)
}

const handleSearch = () => {
  pagination.currentPage = 1
  queryUserList()
}

const resetSearch = () => {
  searchForm.username = ''
  searchForm.phonenumber = ''
  searchForm.deviceType = null
  handleSearch()
}

const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection
}

function handleViewDetail(row: any) {
  currentRow.value = row
  detailVisible.value = true
}

function handleKickout(row: any) {
  ElMessageBox.confirm(`确定要强制下线用户【${row.nickname}】吗？\n该操作将立即终止其当前会话。`, '警告', {
    confirmButtonText: '确定强退',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // 调用后端强退接口
      ElMessage.success(`用户 ${row.username} 已强制下线`)
      queryUserList()
    })
    .catch(() => {})
}

function handleBatchKickout() {
  if (multipleSelection.value.length === 0) return
  
  const names = multipleSelection.value.map(item => item.nickname).join('、')
  ElMessageBox.confirm(`确定要强制下线选中的 ${multipleSelection.value.length} 个用户吗？\n涉及用户：${names}`, '批量强退警告', {
    confirmButtonText: '确定强退',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      ElMessage.success('批量强退成功')
      queryUserList()
      multipleSelection.value = []
      if(userTableRef.value) userTableRef.value.clearSelection()
    })
    .catch(() => {})
}

onMounted(() => {
  queryUserList()
})
</script>

<style scoped>
.online-user-container {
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

:deep(.el-table__row) {
  height: 60px; /* 在线用户行高稍微调大以容纳两行信息 */
}

/* 调整描述列表样式 */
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