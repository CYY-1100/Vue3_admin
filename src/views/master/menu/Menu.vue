<template>
  <div class="menu-container">
    <el-card shadow="never" class="table-card">
      <!-- 功能区 -->
      <el-row justify="space-between" class="table-header">
        <span>
          <el-button type="primary" size="small" @click="handleAddRootMenu()">
            新增根菜单
          </el-button>

        </span>

        <span><el-popover placement="bottom-end" :width="200" trigger="click">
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
          </el-popover></span>
      </el-row>

      <!-- 表格 -->
      <el-table ref="menuTableRef" :data="tableData" v-loading="loading"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" row-key="menuId" class="table-content"
        default-expand-all :indent="30">
        <el-table-column v-if="isColumnVisible('menuName')" prop="menuName" label="菜单名称" min-width="200">
          <template #default="scope">
            <span>
              <el-icon style="vertical-align: middle; margin-right: 5px">
                <component :is="scope.row.icon || Menu" />
              </el-icon>
              <span style="vertical-align: middle">{{ scope.row.menuName }}</span>
            </span>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('orderNum')" prop="orderNum" label="排序" width="100" align="center" />

        <el-table-column v-if="isColumnVisible('perms')" prop="perms" label="权限标识" min-width="180"
          show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('component')" prop="component" label="组件路径" min-width="200"
          show-overflow-tooltip />

        <el-table-column v-if="isColumnVisible('status')" prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="small">
              {{ scope.row.status === 1 ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column v-if="isColumnVisible('createTime')" prop="createTime" label="创建时间" width="160" />

        <el-table-column label="操作" width="300" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleAddChild(scope.row)">
              新增
            </el-button>
            <el-button link type="primary" size="small" @click="handleAddEdit(scope.row)">
              编辑
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 拖拽排序助手 -->
    <el-button type="success" size="small" plain class="sort-btn" @click="startDragSort" :disabled="dragging">
      {{ dragging ? '排序中...' : '拖拽排序' }}
    </el-button>

    <!-- 新增、编辑对话框 -->
    <!-- <MenuAddEdit
      v-if="dialogVisible"
      :dialogVisible="dialogVisible"
      :menuId="currentMenuId"
      :parentId="currentParentId"
      @closeDialog="closeDialog"
      @success="queryMenuList"
    /> -->
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { Menu, Setting } from '@element-plus/icons-vue'
// import MenuAddEdit from './components/MenuAddEdit.vue'

// --- 模拟数据 (树形结构) ---
const mockData = [
  {
    menuId: 1,
    menuName: '系统管理',
    icon: 'Operation',
    orderNum: 1,
    perms: 'system',
    component: 'Layout',
    status: 1,
    createTime: '2026-01-01 08:00:00',
    children: [
      {
        menuId: 11,
        menuName: '用户管理',
        icon: 'User',
        orderNum: 1,
        perms: 'system:user:list',
        component: 'system/user/index',
        status: 1,
        createTime: '2026-01-02 09:00:00',
        children: [
          {
            menuId: 111,
            menuName: '用户新增',
            icon: '',
            orderNum: 1,
            perms: 'system:user:add',
            component: '',
            status: 1,
            createTime: '2026-01-03 10:00:00',
          },
          {
            menuId: 112,
            menuName: '用户修改',
            icon: '',
            orderNum: 2,
            perms: 'system:user:edit',
            component: '',
            status: 1,
            createTime: '2026-01-03 10:00:00',
          },
          {
            menuId: 113,
            menuName: '用户删除',
            icon: '',
            orderNum: 3,
            perms: 'system:user:remove',
            component: '',
            status: 1,
            createTime: '2026-01-03 10:00:00',
          },
        ],
      },
      {
        menuId: 12,
        menuName: '角色管理',
        icon: 'Avatar',
        orderNum: 2,
        perms: 'system:role:list',
        component: 'system/role/index',
        status: 1,
        createTime: '2026-01-02 09:00:00',
        children: [
          {
            menuId: 121,
            menuName: '角色新增',
            icon: '',
            orderNum: 1,
            perms: 'system:role:add',
            component: '',
            status: 1,
            createTime: '2026-01-03 10:00:00',
          },
        ],
      },
    ],
  },
  {
    menuId: 2,
    menuName: '内容管理',
    icon: 'Document',
    orderNum: 2,
    perms: 'content',
    component: 'Layout',
    status: 1,
    createTime: '2026-02-01 14:00:00',
    children: [
      {
        menuId: 21,
        menuName: '文章列表',
        icon: 'Tickets',
        orderNum: 1,
        perms: 'content:article:list',
        component: 'content/article/index',
        status: 1,
        createTime: '2026-02-01 14:30:00',
      },
    ],
  },
]

// --- 状态定义 ---
const loading = ref(false)
const dragging = ref(false)
const dialogVisible = ref(false)
const currentMenuId = ref<number>(0)
const currentParentId = ref<number>(0)

// 表格数据
const tableData = ref<any[]>([])
const menuTableRef = ref<typeof ElTable | null>(null)


const allColumns = [
  { prop: 'menuName', label: '菜单名称' },
  { prop: 'orderNum', label: '排序' },
  { prop: 'perms', label: '权限标识' },
  { prop: 'component', label: '组件路径' },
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

// --- 方法定义 ---

function closeDialog() {
  dialogVisible.value = false
}

// 加载数据
const queryMenuList = () => {
  loading.value = true
  setTimeout(() => {
    // 在实际项目中，后端通常会直接返回树形结构的数据
    // 这里直接使用模拟数据
    tableData.value = JSON.parse(JSON.stringify(mockData))
    loading.value = false
  }, 500)
}

// 开始拖拽排序
const startDragSort = () => {
  dragging.value = true
  ElMessage.info('请拖拽行进行排序，完成后点击页面任意处结束')
  // 1. 更改表格为可拖拽模式
  setTableDraggable(true)
  // 2. 监听全局鼠标松开事件，以结束拖拽
  document.addEventListener('mouseup', endDragSort, { once: true })
}

// 结束拖拽排序
const endDragSort = () => {
  dragging.value = false
  setTableDraggable(false)
  // 此处应收集新的排序结果并提交到后端
  // collectAndSubmitSortOrder();
  ElMessage.success('排序完成，数据已更新！')
}

// 设置表格行是否可拖拽
const setTableDraggable = (draggable: boolean) => {
  const rows = document.querySelectorAll('.el-table__body tr')
  rows.forEach((row) => {
    if (draggable) {
      ; (row as HTMLElement).setAttribute('draggable', 'true')
      row.classList.add('draggable-row')
    } else {
      ; (row as HTMLElement).removeAttribute('draggable')
      row.classList.remove('draggable-row')
    }
  })

  if (draggable) {
    attachDragEvents()
  } else {
    detachDragEvents()
  }
}

// 挂载拖拽事件 (简化版示例)
const attachDragEvents = () => {
  // 注意：这是一个高度简化的示例，实际应用中需要更复杂的逻辑来处理嵌套层级的拖拽和数据更新
  const rows = document.querySelectorAll('.draggable-row')
  let draggedRow: HTMLElement | null = null

  rows.forEach((row) => {
    row.addEventListener('dragstart', (e) => {
      draggedRow = e.target as HTMLElement
      setTimeout(() => ((e.target as HTMLElement).style.opacity = '0.4'), 0)
    })

    row.addEventListener('dragend', (e) => {
      ; (e.target as HTMLElement).style.opacity = ''
    })

    row.addEventListener('dragover', (e) => {
      e.preventDefault() // 必须阻止默认行为才能触发drop
      // 添加视觉反馈
    })

    row.addEventListener('drop', (e) => {
      e.preventDefault()
      if (draggedRow && draggedRow !== e.target) {
        // 简单的同级交换位置逻辑，未考虑父子层级复杂情况
        // const targetRow = e.target.closest('.draggable-row') as HTMLElement
        // if (targetRow) {
        //   const parentTbody = targetRow.parentNode!
        //   parentTbody.insertBefore(draggedRow, targetRow.nextSibling || targetRow)
        // }
      }
    })
  })
}

const detachDragEvents = () => {
  const rows = document.querySelectorAll('.draggable-row')
  rows.forEach((row) => {
    row.removeEventListener('dragstart', () => { })
    row.removeEventListener('dragend', () => { })
    row.removeEventListener('dragover', () => { })
    row.removeEventListener('drop', () => { })
  })
}

// 新增根菜单
function handleAddRootMenu() {
  currentMenuId.value = 0
  currentParentId.value = 0 // 0 表示根节点
  dialogVisible.value = true
  console.log('Open Add Root Menu Dialog')
}

// 新增子菜单
function handleAddChild(row: any) {
  currentMenuId.value = 0
  currentParentId.value = row.menuId
  dialogVisible.value = true
  console.log(`Open Add Child Menu Dialog for parent: ${row.menuName}`)
}

// 修改菜单
function handleAddEdit(row: any) {
  currentMenuId.value = row.menuId
  currentParentId.value = row.parentId || 0 // 如果没有parentId，则为根节点
  dialogVisible.value = true
  console.log(`Open Edit Menu Dialog for: ${row.menuName}`)
}

// 删除菜单
function handleDelete(row: any) {
  ElMessageBox.confirm(`确定要删除菜单【${row.menuName}】及其所有子菜单吗？`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      // 在真实场景中，这里会调用API
      // deleteMenu(row.menuId).then(() => {
      //   queryMenuList(); // 刷新列表
      // });
      ElMessage.success('删除成功')
      queryMenuList() // 模拟删除成功后刷新
    })
    .catch(() => { })
}

onMounted(() => {
  queryMenuList()
})
</script>

<style scoped>
.menu-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
  position: relative;
  /* 为浮动按钮定位 */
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

.sort-btn {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 10;
}

:deep(.table-content) {
  --el-table-border-color: #d3d3d3;
  border: 1px solid #d3d3d3;
  border-bottom: none !important;
  width: 100%;
  flex: 1;
  overflow: auto;
}

/* 拖拽时的行样式 */
.draggable-row {
  cursor: move;
  user-select: none;
}

.draggable-row:hover {
  background-color: #f5f7fa;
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
