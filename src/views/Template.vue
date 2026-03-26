<template>
  <div class="wh100 col hidden">
    <!-- 搜索区 -->
    <el-card shadow="never" class="mb-16" v-show="isShowSearch">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="用户名称:">
          <el-input v-model="searchForm.username" placeholder="请输入用户名称" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="手机号码:">
          <el-input v-model="searchForm.phonenumber" placeholder="请输入手机号码" clearable @keyup.enter="handleSearch" />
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

    <!-- 数据展示 -->
    <el-card shadow="never" class="flex_1">
      <!-- 功能区 -->
      <el-row justify="space-between" class="mb-16">
        <span>
          <el-button type="primary" size="small" @click="addEditUser()">新增</el-button>
          <el-button type="danger" size="small" @click="delUserByIds()" plain
            :disabled="selectedIds.length === 0">批量删除</el-button>
        </span>

        <span>
          <el-button type="info" size="small" @click="isShowSearch = !isShowSearch">
            {{ isShowSearch ? '隐藏' : '显示' }}搜索
          </el-button>

          <ColumnSettings v-model:columns="columns"/>
        </span>
      </el-row>

      <!-- 表格 -->
      <BaseTable :columns="columns" :data="tableData" :showSelection="true" :loading="loading" @sort-change="sortChange"
        :height="'590px'" @selection-change="selectChange">

        <template #role="{ row }">
          <span v-if="row.role == 'user'">普通用户</span>
          <span v-else-if="row.role == 'admin'">管理员</span>
          <span v-else>-</span>
        </template>

        <template #status="{ row }">
          <el-switch v-model="row.status" :active-value="1" :inactive-value="0" inline-prompt active-text="启"
            inactive-text="停" @change="handleStatusChange(row)" />
        </template>

        <template #action="{ row }">
          <el-button link type="primary" size="small" @click="addEditUser(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="delUserByIds(row)">删除</el-button>
        </template>
      </BaseTable>

      <!-- 分页 -->
      <BasePager :pagination="pagination" @update:pagination="handlePaginationUpdate"/>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import BaseTable, { TableColumn } from '@/components/BaseTable.vue';
import BasePager, { PaginationConfig } from '@/components/BasePager.vue';
import ColumnSettings from '@/components/ColumnSettings.vue';

// 搜索值
const searchForm = reactive({
  username: '',
  phonenumber: '',
  status: null as number | null,
})

// 定义表头
const columns = ref<TableColumn[]>([
  { prop: 'name', label: '姓名', minWidth: 120, sortable: true },
  { prop: 'age', label: '年龄', width: 120, sortable: true },
  { prop: 'email', label: '邮箱', minWidth: 200, sortable: true },
  { prop: 'role', label: '角色', width: 120, sortable: true },
  { prop: 'status', label: '状态', width: 120, sortable: true },
  { prop: 'action', label: '操作', width: 150, fixed: 'right' }
]);

// 列表数据
const tableData = ref([
  { id: 1, name: '张三', age: 28, email: 'zhangsan@example.com', role: 'admin', status: 1 },
  { id: 2, name: '李四', age: 24, email: 'lisi@example.com', role: 'user', status: 0 },
  { id: 3, name: '王五', age: 30, email: 'wangwu@example.com', role: 'user', status: 1 },
  { id: 4, name: '赵六', age: 29, email: 'zhaoliu@example.com', role: 'user', status: 1 },
  { id: 5, name: '孙七', age: 35, email: 'sunqi@example.com', role: 'editor', status: 1 },
  { id: 6, name: '周八', age: 22, email: 'zhouba@example.com', role: 'guest', status: 0 },
  { id: 7, name: '吴九', age: 41, email: 'wujiu@example.com', role: 'admin', status: 1 },
  { id: 8, name: '郑十', age: 27, email: 'zhengshi@example.com', role: 'user', status: 1 },
  { id: 9, name: '陈十一', age: 33, email: 'chenshiyi@example.com', role: 'user', status: 0 },
  { id: 10, name: '褚十二', age: 25, email: 'chushier@example.com', role: 'editor', status: 1 },
  { id: 11, name: '卫十三', age: 38, email: 'weishisan@example.com', role: 'user', status: 1 },
  { id: 12, name: '蒋十四', age: 21, email: 'jiangshisi@example.com', role: 'guest', status: 0 },
]);

// 分页
const pagination = reactive<PaginationConfig>({
  currentPage: 1,
  pageSize: 1,
  pageSizes: [1, 20, 50, 100],
  total: 100
});

// 显示搜索
const isShowSearch = ref(true)
const loading = ref(false);

// 多选
const selectedIds = ref<any[]>([])

// ------------------------------------function---------------------------
function handlePaginationUpdate(newConfig: PaginationConfig) {
  console.log('分页更新:', newConfig);
};

function selectChange(ids: []) {
  selectedIds.value = ids
}

function sortChange(row: any) {
  console.log(row)
}

function queryUserList() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1500)
}

function handleSearch() {
  queryUserList()
}

function resetSearch() {
  searchForm.username = ''
  searchForm.phonenumber = ''
  searchForm.status = null
  handleSearch()
}

// 新增编辑
function addEditUser(row?: any) {
  if (row) {
    ElMessage.info('edit功能')
  } else {
    ElMessage.info('新增功能')
  }
}

// 删除
function delUserByIds(row?: any) {
  console.log(row)
  let msg = `确定要删除选中的 ${selectedIds.value.length} 个用户吗？`
  if (row) {
    msg = `确定要删除用户【${row.name}】吗？`
  }
  ElMessageBox.confirm(msg, '警告', { type: 'warning' })
    .then(() => {
      ElMessage.success('批量删除成功')
      queryUserList()
    })
    .catch(() => { })
}

// 启用停用用户
function handleStatusChange(row: any) {
  if (row.name) {
    ElMessage.success(`已${row.status === 1 ? '启用' : '停用'}用户：${row.name}`)
  }
}
</script>

<style scoped>
.search-form .el-form-item {
  margin: 2px 16px 2px 0px;
}
</style>
