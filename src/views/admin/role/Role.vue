<template>
  <div class="role-container">
    <!-- 搜索区域 -->
    <el-card shadow="never" class="search-card" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="角色名称:">
          <el-input v-model="searchForm.roleName" placeholder="请输入角色名称" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="角色权限:">
          <el-input v-model="searchForm.roleKey" placeholder="请输入角色权限字符" clearable @keyup.enter="handleSearch" />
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
        <el-button type="primary" size="small" @click="handleAddEdit()"> 新增 </el-button>

        <span>
          <el-button type="info" size="small" @click="isShowSearch = !isShowSearch">
            {{ isShowSearch ? '隐藏搜索' : '显示搜索' }}
          </el-button>
          <el-popover placement="bottom-end" :width="200" trigger="click">
            <template #reference>
              <el-button type="info" size="small">
                <el-icon>
                  <Setting />
                </el-icon>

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
      <el-table ref="roleTableRef" :data="tableData" v-loading="loading" :stripe="true" class="table-content"
        highlight-current-row>
        <el-table-column v-if="isColumnVisible('roleName')" prop="roleName" label="角色名称" min-width="150"
          show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('roleKey')" prop="roleKey" label="角色权限" width="150"
          show-overflow-tooltip>
          <template #default="scope">
            <el-tag effect="plain">{{ scope.row.roleKey }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('roleSort')" prop="roleSort" label="显示顺序" width="100" align="center" />
        <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch v-model="scope.row.status" :active-value="1" :inactive-value="0" inline-prompt active-text="启"
              inactive-text="停" @change="handleStatusChange(scope.row)" />
          </template>
        </el-table-column>
        <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" width="180" />
        <el-table-column v-if="isColumnVisible('remark')" prop="remark" label="备注" min-width="150"
          show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleAddEdit(scope.row)">
              编辑
            </el-button>
            <el-button link type="primary" size="small" @click="handleAllocPerm(scope.row)">
              分配权限
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增、编辑对话框 -->
    <!-- 注意：需要创建对应的 RoleAddEdit.vue 组件 -->
    <!-- <RoleAddEdit
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :roleId="currentRoleId"
      @closeDialog="closeDialog"
      @success="queryRoleList"
    /> -->

    <!-- 分配权限对话框 (示例占位，实际需单独组件或抽屉) -->
    <el-dialog v-model="permDialogVisible" title="分配权限" width="30%">
      <p>此处集成权限树选择组件...</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="permDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="permDialogVisible = false">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Plus, Setting } from '@element-plus/icons-vue'
// 假设你有一个对应的角色编辑组件
// import RoleAddEdit from './components/RoleAddEdit.vue'

// --- 模拟数据 (扁平化) ---
const mockData = [
  {
    id: 1,
    roleName: '超级管理员',
    roleKey: 'admin',
    roleSort: 1,
    status: 1,
    createTime: '2026-01-01 10:00:00',
    remark: '拥有系统所有权限',
  },
  {
    id: 2,
    roleName: '普通用户',
    roleKey: 'common',
    roleSort: 2,
    status: 1,
    createTime: '2026-01-02 10:00:00',
    remark: '基础查看权限',
  },
  {
    id: 3,
    roleName: '测试角色',
    roleKey: 'test',
    roleSort: 3,
    status: 0,
    createTime: '2026-01-03 10:00:00',
    remark: '用于测试功能',
  },
]

// --- 状态定义 ---
const isShowSearch = ref(true)
const loading = ref(false)
const dialogVisible = ref(false)
const permDialogVisible = ref(false) // 分配权限弹窗
const currentRoleId = ref<string | number>('')

const searchForm = reactive({
  roleName: '',
  roleKey: '',
  status: null as number | null,
})

// 表格数据
const tableData = ref<any[]>([])

const roleTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'roleName', label: '角色名称' },
  { prop: 'roleKey', label: '角色权限' },
  { prop: 'roleSort', label: '显示顺序' },
  { prop: 'status', label: '状态' },
  { prop: 'createTime', label: '创建时间' },
  { prop: 'remark', label: '备注' },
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
const queryRoleList = () => {
  loading.value = true
  setTimeout(() => {
    // 模拟后端筛选逻辑
    let data = JSON.parse(JSON.stringify(mockData))

    if (searchForm.roleName) {
      data = data.filter((item: any) => item.roleName.includes(searchForm.roleName))
    }
    if (searchForm.roleKey) {
      data = data.filter((item: any) => item.roleKey.includes(searchForm.roleKey))
    }
    if (searchForm.status !== null && searchForm.status !== undefined) {
      data = data.filter((item: any) => item.status === searchForm.status)
    }

    tableData.value = data
    loading.value = false
  }, 500)
}

// 搜索
const handleSearch = () => {
  queryRoleList()
}

// 重置
const resetSearch = () => {
  searchForm.roleName = ''
  searchForm.roleKey = ''
  searchForm.status = null
  queryRoleList()
}

// 新增/修改角色
function handleAddEdit(row?: any) {
  currentRoleId.value = row ? row.id : ''
  dialogVisible.value = true
}

// 分配权限
function handleAllocPerm(row: any) {
  currentRoleId.value = row.id
  permDialogVisible.value = true
  // 实际场景中这里会打开一个包含权限树的对话框或抽屉
}

// 导出
function handleExport() {
  ElMessage.info('触发导出功能')
}

// 删除角色
function handleDelete(row: any) {
  ElMessageBox.confirm(`确定要删除角色【${row.roleName}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteRole(row.id)
    })
    .catch(() => { })
}

// 删除请求
function deleteRole(id: string | number) {
  // 调用后端 API
  ElMessage.success('删除成功')
  queryRoleList()
}

// 状态切换
function handleStatusChange(row: any) {
  const text = row.status === 1 ? '启用' : '停用'
  ElMessage.success(`已${text}角色：${row.roleName}`)
  // 调用后端 API 更新状态
}

// 加载数据
onMounted(() => {
  queryRoleList()
})
</script>

<style scoped>
.role-container {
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
  /* 防止溢出 */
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
  /* 自适应高度，减去 header 的高度 */
  flex: 1;
  overflow: auto;
}

/* 优化表格行高 */
:deep(.el-table__row) {
  height: 45px;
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
