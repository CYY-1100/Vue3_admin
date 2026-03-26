<template>
  <div class="announcement-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="公告标题:">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入公告标题"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="公告类型:">
          <el-select v-model="searchForm.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="系统公告" value="system" />
            <el-option label="活动公告" value="activity" />
            <el-option label="政策公告" value="policy" />
          </el-select>
        </el-form-item>

        <el-form-item label="发布状态：">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="已发布" :value="1" />
            <el-option label="草稿" :value="0" />
            <el-option label="已撤回" :value="-1" />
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
          <el-button type="primary" size="small" @click="handleAddEdit()"> 新建公告 </el-button>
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
        ref="announcementTableRef"
        :data="tableData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />

        <el-table-column v-if="isColumnVisible('title')" prop="title" label="公告标题" min-width="200" show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('type')" prop="type" label="公告类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)" size="small">
              {{ getTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('publisher')" prop="publisher" label="发布者" width="120" align="center" />

        <el-table-column v-if="isColumnVisible('status')" prop="status" label="发布状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)" size="small">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('publishTime')" prop="publishTime" label="发布时间" width="160" />

        <el-table-column v-if="isColumnVisible('revokeTime')" prop="revokeTime" label="撤回时间" width="160" />

        <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" width="160" />

        <el-table-column label="操作" width="300" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handlePreview(scope.row)">
              预览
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
            <el-button
              v-if="scope.row.status === 1"
              link
              type="warning"
              size="small"
              @click="handleRevoke(scope.row)"
            >
              撤回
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
          @size-change="queryAnnouncementList"
          @current-change="queryAnnouncementList"
        />
      </div>
    </el-card>

    <!-- 新增、编辑对话框 -->
    <!-- <AnnouncementAddEdit
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :announcementId="currentAnnouncementId"
      @closeDialog="closeDialog"
      @success="queryAnnouncementList"
    /> -->

    <!-- 预览公告详情对话框 -->
    <el-dialog v-model="previewVisible" title="预览公告" width="60%" top="5vh">
      <div v-if="currentAnnouncement" class="announcement-preview">
        <h3>{{ currentAnnouncement.title }}</h3>
        <p>
          <small
            >发布者：{{ currentAnnouncement.publisher }} &nbsp;&nbsp; 发布时间：{{
              currentAnnouncement.publishTime || '-'
            }}</small
          >
        </p>
        <hr style="margin: 16px 0" />
        <div class="content-body" v-html="currentAnnouncement.content"></div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="previewVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
// import AnnouncementAddEdit from './components/AnnouncementAddEdit.vue'

// --- 模拟数据 ---
const mockData = [
  {
    id: 1,
    title: '关于公司新系统上线的正式公告',
    content:
      '<p>各位同事：</p><p>为了提升工作效率，公司新的OA系统将于下周一正式上线，请大家提前熟悉操作流程。</p><p>如有疑问，请联系IT部门。</p>',
    type: 'system',
    publisher: 'Admin',
    status: 1, // 已发布
    publishTime: '2026-03-15 10:00:00',
    revokeTime: null,
    createTime: '2026-03-14 15:30:00',
  },
  {
    id: 2,
    title: '春季团建活动正式通知',
    content:
      '<p>春暖花开，公司计划于本周末组织一次户外团建活动，地点为郊外公园，期待大家踊跃报名！</p><p>报名截止日期为本周五。</p>',
    type: 'activity',
    publisher: 'HR',
    status: 1, // 已发布
    publishTime: '2026-03-18 09:15:00',
    revokeTime: null,
    createTime: '2026-03-17 16:00:00',
  },
  {
    id: 3,
    title: '考勤制度微调说明（草稿）',
    content:
      '<p>根据最新规定，公司的考勤打卡时间将进行微调，请各部门负责人及时传达给下属员工。</p>',
    type: 'policy',
    publisher: 'Admin',
    status: 0, // 草稿
    publishTime: null,
    revokeTime: null,
    createTime: '2026-03-20 11:00:00',
  },
  {
    id: 4,
    title: '关于年度体检安排的通知',
    content: '<p>公司定于下个月初进行年度员工体检，请全体员工关注后续具体安排邮件。</p>',
    type: 'system',
    publisher: 'HR',
    status: -1, // 已撤回
    publishTime: '2026-03-10 14:00:00',
    revokeTime: '2026-03-11 09:30:00',
    createTime: '2026-03-09 10:00:00',
  },
]

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const dialogVisible = ref(false)
const previewVisible = ref(false)

const currentAnnouncementId = ref<string | number>('')
const currentAnnouncement = ref<any>(null)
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
const announcementTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'title', label: '公告标题' },
  { prop: 'type', label: '公告类型' },
  { prop: 'publisher', label: '发布者' },
  { prop: 'status', label: '发布状态' },
  { prop: 'publishTime', label: '发布时间' },
  { prop: 'revokeTime', label: '撤回时间' },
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
    activity: '活动公告',
    policy: '政策公告',
  }
  return map[type] || type
}

// 根据状态获取标签类型
const getStatusTagType = (status: number): '' | 'success' | 'warning' | 'info' | 'danger' => {
  if (status === 1) return 'success' // 已发布
  if (status === 0) return 'info' // 草稿
  if (status === -1) return 'danger' // 已撤回
  return 'info'
}

// 根据状态获取标签文本
const getStatusLabel = (status: number): string => {
  const map: Record<number, string> = ['已发布', '草稿', '已撤回']
  return map[status] || '未知'
}

// 加载数据
const queryAnnouncementList = () => {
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
  queryAnnouncementList()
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

// 新增/修改公告
function handleAddEdit(row?: any) {
  currentAnnouncementId.value = row ? row.id : ''
  dialogVisible.value = true
}

// 预览公告
function handlePreview(row: any) {
  currentAnnouncement.value = row
  previewVisible.value = true
}

// 删除公告
function handleDelete(row: any) {
  ElMessageBox.confirm(`确定要删除公告【${row.title}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteAnnouncement(row.id)
    })
    .catch(() => {})
}

// 批量删除
function handleBatchDelete() {
  const ids = multipleSelection.value.map((item) => item.id).join(',')
  ElMessageBox.confirm(`确定要删除选中的 ${multipleSelection.value.length} 个公告吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteAnnouncement(ids) // 传入逗号分隔的ID
    })
    .catch(() => {})
}

function deleteAnnouncement(ids: string | number) {
  ElMessage.success('删除成功')
  queryAnnouncementList()
}

// 发布公告
function handlePublish(row: any) {
  ElMessageBox.confirm(`确定要发布公告【${row.title}】吗？此操作不可逆。`, '提示', {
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

// 撤回公告
function handleRevoke(row: any) {
  ElMessageBox.confirm(`确定要撤回公告【${row.title}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // 这里模拟一个API调用
      row.status = -1
      row.revokeTime = new Date().toLocaleString()
      ElMessage.success('撤回成功')
    })
    .catch(() => {})
}

onMounted(() => {
  queryAnnouncementList()
})
</script>

<style scoped>
.announcement-container {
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

.announcement-preview h3 {
  margin-top: 0;
  color: #303133;
}

.announcement-preview .content-body {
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
