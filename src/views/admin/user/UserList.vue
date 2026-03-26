<template>
  <div class="user-container">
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
            {{ isShowSearch ? '隐藏' : '显示' }}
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

        <el-table-column v-if="isColumnVisible('avatar')" label="用户头像" width="80" align="center">
          <template #default="scope">
            <el-avatar :size="40" :src="scope.row.avatar || defaultAvatar">
              {{ scope.row.username.substring(0, 1) }}
            </el-avatar>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('username')" prop="username" label="用户名称" min-width="120" show-overflow-tooltip />
        <el-table-column v-if="isColumnVisible('nickname')" prop="nickname" label="用户昵称" min-width="120" show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('deptName')" prop="deptName" label="所属部门" min-width="150" show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('roles')" label="角色" min-width="150" show-overflow-tooltip>
          <template #default="scope">
            <el-tag
              v-for="(role, index) in scope.row.roles"
              :key="index"
              size="small"
              style="margin-right: 4px"
              :type="index === 0 ? 'primary' : 'info'"
            >
              {{ role }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('phonenumber')" prop="phonenumber" label="手机号码" width="130" />

        <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" width="80" align="center">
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

        <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" width="160" />

        <el-table-column label="操作" width="240" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleAddEdit(scope.row)">
              编辑
            </el-button>
            <el-button link type="primary" size="small" @click="handleResetPwd(scope.row)">
              重置密码
            </el-button>
            <el-button link type="primary" size="small" @click="handleAllocRole(scope.row)">
              分配角色
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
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

    <el-dialog v-model="resetPwdVisible" title="重置密码" width="400px">
      <el-form :model="resetPwdForm" label-width="80px">
        <el-form-item label="新密码">
          <el-input
            v-model="resetPwdForm.password"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input
            v-model="resetPwdForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resetPwdVisible = false">取消</el-button>
          <el-button type="primary" @click="submitResetPwd">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog v-model="allocRoleVisible" title="分配角色" width="400px">
      <el-form>
        <el-form-item label="选择角色">
          <el-select v-model="selectedRoles" multiple placeholder="请选择角色" style="width: 100%">
            <el-option label="超级管理员" value="admin" />
            <el-option label="普通用户" value="common" />
            <el-option label="财务专员" value="finance" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="allocRoleVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAllocRole">确定</el-button>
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

const mockData = [
  {
    id: 1,
    username: 'admin',
    nickname: '超级管理员',
    deptName: '研发部',
    roles: ['超级管理员'],
    phonenumber: '13800138000',
    status: 1,
    avatar: '',
    createTime: '2026-01-01 08:00:00',
  },
  {
    id: 2,
    username: 'zhangsan',
    nickname: '张三',
    deptName: '市场部',
    roles: ['普通用户', '销售'],
    phonenumber: '13912345678',
    status: 1,
    avatar: '',
    createTime: '2026-02-10 09:30:00',
  },
  {
    id: 3,
    username: 'lisi',
    nickname: '李四',
    deptName: '财务部',
    roles: ['财务专员'],
    phonenumber: '13787654321',
    status: 0,
    avatar: '',
    createTime: '2026-03-05 14:20:00',
  },
]

const isShowSearch = ref(true)
const loading = ref(false)
const dialogVisible = ref(false)
const resetPwdVisible = ref(false)
const allocRoleVisible = ref(false)

const currentUserId = ref<string | number>('')
const multipleSelection = ref<any[]>([])

const searchForm = reactive({
  username: '',
  phonenumber: '',
  status: null as number | null,
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
})

const tableData = ref<any[]>([])
const userTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'avatar', label: '用户头像' },
  { prop: 'username', label: '用户名称' },
  { prop: 'nickname', label: '用户昵称' },
  { prop: 'deptName', label: '所属部门' },
  { prop: 'roles', label: '角色' },
  { prop: 'phonenumber', label: '手机号码' },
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

const resetPwdForm = reactive({
  password: '',
  confirmPassword: '',
})

const selectedRoles = ref<string[]>([])

function closeDialog() {
  dialogVisible.value = false
}

const queryUserList = () => {
  loading.value = true
  setTimeout(() => {
    let data = JSON.parse(JSON.stringify(mockData))

    if (searchForm.username) {
      data = data.filter((item: any) => item.username.includes(searchForm.username))
    }
    if (searchForm.phonenumber) {
      data = data.filter((item: any) => item.phonenumber.includes(searchForm.phonenumber))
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

const handleSearch = () => {
  pagination.currentPage = 1
  queryUserList()
}

const resetSearch = () => {
  searchForm.username = ''
  searchForm.phonenumber = ''
  searchForm.status = null
  handleSearch()
}

const handleSelectionChange = (selection: any[]) => {
  multipleSelection.value = selection
}

function handleAddEdit(row?: any) {
  currentUserId.value = row ? row.id : ''
  dialogVisible.value = true
}

function handleDelete(row: any) {
  ElMessageBox.confirm(`确定要删除用户【${row.username}】吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteUser(row.id)
    })
    .catch(() => {})
}

function handleBatchDelete() {
  const ids = multipleSelection.value.map((item) => item.id).join(',')
  ElMessageBox.confirm(`确定要删除选中的 ${multipleSelection.value.length} 个用户吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      deleteUser(ids)
    })
    .catch(() => {})
}

function deleteUser(ids: string | number) {
  ElMessage.success('删除成功')
  queryUserList()
}

function handleStatusChange(row: any) {
  const text = row.status === 1 ? '启用' : '停用'
  ElMessage.success(`已${text}用户：${row.username}`)
}

function handleResetPwd(row: any) {
  currentUserId.value = row.id
  resetPwdForm.password = ''
  resetPwdForm.confirmPassword = ''
  resetPwdVisible.value = true
}

function submitResetPwd() {
  if (!resetPwdForm.password) {
    ElMessage.warning('请输入新密码')
    return
  }
  if (resetPwdForm.password !== resetPwdForm.confirmPassword) {
    ElMessage.error('两次输入的密码不一致')
    return
  }
  ElMessage.success('密码重置成功')
  resetPwdVisible.value = false
}

function handleAllocRole(row: any) {
  currentUserId.value = row.id
  selectedRoles.value = [...row.roles]
  allocRoleVisible.value = true
}

function submitAllocRole() {
  ElMessage.success('角色分配成功')
  allocRoleVisible.value = false
  queryUserList()
}

onMounted(() => {
  queryUserList()
})
</script>

<style scoped>
.user-container {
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
  height: 55px;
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
