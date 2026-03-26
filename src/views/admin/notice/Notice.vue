<template>
  <div class="notice-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="通知标题:">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入通知标题"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="通知类型:">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="系统公告" value="system" />
            <el-option label="活动通知" value="activity" />
            <el-option label="政策更新" value="policy" />
          </el-select>
        </el-form-item>

        <el-form-item label="发布状态：">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="已发布" :value="1" />
            <el-option label="草稿" :value="0" />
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
        ref="noticeTableRef"
        :data="tableData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />

        <el-table-column v-if="isColumnVisible('title')" prop="title" label="通知标题" min-width="200" show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('type')" prop="type" label="通知类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)" size="small">
              {{ getTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('publisher')" prop="publisher" label="发布人" width="120" align="center" />

        <el-table-column v-if="isColumnVisible('status')" prop="status" label="发布状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
              {{ scope.row.status === 1 ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('publishTime')" prop="publishTime" label="发布时间" width="160" />

        <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" width="160" />

        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="handleAddEdit(scope.row)">
              编辑
            </el-button>
            <el-button
              v-if="scope.row.status === 0"
              link
              type="success"
              size="small"
              @click="handlePublish(scope.row)"
            >
              发布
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
          @size-change="queryNoticeList"
          @current-change="queryNoticeList"
        />
      </div>
    </el-card>

    <!-- 新增、编辑对话框 -->
    <!-- <NoticeAddEdit
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :noticeId="currentNoticeId"
      @closeDialog="closeDialog"
      @success="queryNoticeList"
    /> -->

    <!-- 查看通知详情对话框 -->
    <el-dialog v-model="viewDetailVisible" title="通知详情" width="60%" top="5vh">
      <div v-if="currentNotice" class="notice-detail">
        <h3>{{ currentNotice.title }}</h3>
        <p><strong>类型：</strong>{{ getTypeLabel(currentNotice.type) }}</p>
        <p><strong>发布人：</strong>{{ currentNotice.publisher }}</p>
        <p><strong>发布时间：</strong>{{ currentNotice.publishTime || '-' }}</p>
        <p><strong>创建时间：</strong>{{ currentNotice.createTime }}</p>
        <div class="content-wrapper">
          <strong>内容：</strong>
          <div class="content-body" v-html="currentNotice.content"></div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="viewDetailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
// import NoticeAddEdit from './components/NoticeAddEdit.vue'

// --- 模拟数据 ---
const mockData = [
  {
    id: 1,
    title: '关于公司新系统上线的通知',
    content:
      '<p>各位同事：</p><p>为了提升工作效率，公司新的OA系统将于下周一正式上线，请大家提前熟悉操作流程。</p>',
    type: 'system',
    publisher: 'Admin',
    status: 1,
    publishTime: '2026-03-15 10:00:00',
    createTime: '2026-03-14 15:30:00',
  },
  {
    id: 2,
    title: '春季团建活动邀请',
    content:
      '<p>春暖花开，公司计划于本周末组织一次户外团建活动，地点为郊外公园，期待大家踊跃报名！</p>',
    type: 'activity',
    publisher: 'HR',
    status: 1,
    publishTime: '2026-03-18 09:15:00',
    createTime: '2026-03-17 16:00:00',
  },
  {
    id: 3,
    title: '考勤制度更新说明',
    content:
      '<p>根据最新规定，公司的考勤打卡时间将进行微调，请各部门负责人及时传达给下属员工。</p>',
    type: 'policy',
    publisher: 'Admin',
    status: 0, // 草稿
    publishTime: null,
    createTime: '2026-03-20 11:00:00',
  },
]

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const dialogVisible = ref(false)
const viewDetailVisible = ref(false)

const currentNoticeId = ref<string | number>('')
const currentNotice = ref<any>(null)
const multipleSelection = ref<any[]>([])

const searchForm = reactive({
  title: '',
  type: null as string | null,
  status: null as number | null,
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

// 表格数据
const tableData = ref<any[]>([])
const noticeTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'title', label: '通知标题' },
  { prop: 'type', label: '通知类型' },
  { prop: 'publisher', label: '发布人' },
  { prop: 'status', label: '发布状态' },
  { prop: 'publishTime', label: '发布时间' },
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

// 根据类型获取标签类型
const getTypeTagType = (type: string): '' | 'success' | 'warning' | 'info' | 'danger' => {
  switch (type) {
    case 'system':
      return 'danger'
    case 'activity':
      return 'success'
    case 'policy':
      return 'warning'
    default:
      return 'info'
  }
}

// 根据类型获取标签文本
const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    system: '系统公告',
    activity: '活动通知',
    policy: '政策更新',
  }
  return map[type] || type
}

// 加载数据
const queryNoticeList = () => {
  loading.value = true
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockData))

    // 简单的前端过滤模拟
    if (searchForm.title) {
      data = data.filter((item: any) => item.title.includes(searchForm.title))
    }
    if (searchForm.type) {
      data = data.filter((item: any) => item.type === searchForm.type)
    }
    if (searchForm.status !== null && searchForm.status !== undefined) {
      data = data.filter((item: any) => item.status === searchForm.status)
    }

    pagination.total = data.length
    // 模拟分页切片
    const start = (pagination.currentPage - 1) * pagination.pageSize
    const end = start + pagination.pageSize
    tableData.value = data.slice(start, end)

    loading.value = false
  }, 500)
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  queryNoticeList()
}

// 重置
const resetSearch = () => {
  searchForm.title = ''
  searchForm.type = null
  searchForm.status = null
  handleSearch()
}

// 多选变化
const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection
}

// 新增/修改通知
function handleAddEdit(row?: any) {
  currentNoticeId.value = row ? row.id : ''
  dialogVisible.value = true
}

// 查看通知详情
function handleView(row: any) {
  currentNotice.value = row
  viewDetailVisible.value = true
}

// 删除通知
function handleDelete(row: any) {
  ElMessageBox.confirm(`确定要删除通知【${row.title}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteNotice(row.id)
    })
    .catch(() => {})
}

// 批量删除
function handleBatchDelete() {
  const ids = multipleSelection.value.map((item) => item.id).join(',')
  ElMessageBox.confirm(`确定要删除选中的 ${multipleSelection.value.length} 个通知吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteNotice(ids) // 传入逗号分隔的ID
    })
    .catch(() => {})
}

function deleteNotice(ids: string | number) {
  ElMessage.success('删除成功')
  queryNoticeList()
}

// 发布通知
function handlePublish(row: any) {
  ElMessageBox.confirm(`确定要发布通知【${row.title}】吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // 这里模拟一个API调用
      row.status = 1
      row.publishTime = new Date().toLocaleString()
      ElMessage.success('发布成功')
    })
    .catch(() => {})
}

onMounted(() => {
  queryNoticeList()
})
</script>

<style scoped>
.notice-container {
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

.notice-detail h3 {
  margin-top: 0;
  color: #303133;
}

.content-wrapper {
  margin-top: 16px;
}

.content-body {
  padding: 10px 0;
  line-height: 1.6;
  color: #606266;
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
