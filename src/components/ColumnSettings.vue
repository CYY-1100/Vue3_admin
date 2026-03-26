<template>
  <el-popover placement="bottom-end" trigger="click">
    <template #reference>
      <el-button type="info" size="small">
        <el-icon>
          <Setting />
        </el-icon>
      </el-button>
    </template>
    <div class="column-settings">
      <div class="column-settings-header">
        <el-checkbox v-model="checkAll" @change="toggleAll">全选</el-checkbox>
      </div>
      <el-checkbox-group :model-value="visibleProps" @update:model-value="handleColumnChange">
        <el-checkbox v-for="col in columns" :key="col.prop" :value="col.prop">{{ col.label }}</el-checkbox>
      </el-checkbox-group>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Setting } from '@element-plus/icons-vue'

interface TableColumn {
  prop: string
  label: string
  width?: string | number
  minWidth?: string | number
  fixed?: 'left' | 'right' | boolean
  align?: 'left' | 'center' | 'right'
  headerAlign?: 'left' | 'center' | 'right'
  sortable?: boolean | 'custom'
  show?: boolean
  formatter?: (val: any, row: any) => string
  render?: (row: any, index: number, col: TableColumn) => any
}

const props = defineProps<{
  columns: TableColumn[]
}>()

const emit = defineEmits<{
  (e: 'update:columns', columns: TableColumn[]): void
}>()

const visibleProps = computed(() => {
  return props.columns.filter(col => col.show !== false).map(col => col.prop)
})

const checkAll = computed({
  get: () => props.columns.every(col => col.show !== false),
  set: (val: boolean) => toggleAll(val)
})

const toggleAll = (val: boolean) => {
  const newColumns = props.columns.map(col => ({ ...col, show: val }))
  emit('update:columns', newColumns)
}

const handleColumnChange = (selectedProps: string[]) => {
  const newColumns = props.columns.map(col => ({
    ...col,
    show: selectedProps.includes(col.prop)
  }))
  emit('update:columns', newColumns)
}
</script>

<style scoped>
.column-settings {
  max-height: 300px;
  overflow-y: auto;
}

.column-settings-header {
  margin-bottom: 4px;
}
</style>
