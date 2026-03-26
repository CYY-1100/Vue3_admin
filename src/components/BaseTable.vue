<template>
    <el-table class="table_content" :data="data" :border="border" stripe loading="true"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }" :height="height"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266' }" @selection-change="handleSelectionChange"
        @sort-change="handleSortChange" ref="tableRef" :row-key="rowKey">
        <!-- 多选列 -->
        <el-table-column v-if="showSelection && visibleColumns.length > 0" type="selection" width="55" align="center"
            fixed="left" />

        <!-- 动态渲染列 -->
        <template v-for="col in visibleColumns" :key="col.prop">
            <el-table-column :prop="col.prop" :label="col.label" :width="col.width" :min-width="col.minWidth"
                :fixed="col.fixed" :align="col.align || 'left'" :header-align="col.headerAlign || 'left'"
                :sortable="col.sortable">
                <template #default="scope">
                    <!-- 情况1: 自定义插槽 (如果父组件传了该列的插槽) -->
                    <slot v-if="$slots[`${col.prop}`]" :name="`${col.prop}`" :row="scope.row" :index="scope.$index"
                        :column="col" />

                    <!-- 情况2: 配置了自定义渲染函数 -->
                    <component v-else-if="col.render" :is="col.render(scope.row, scope.$index, col)" />

                    <!-- 情况3: 默认显示文本 (支持简单格式化) -->
                    <template v-else>
                        {{ getCellValue(scope.row, col.prop, col.formatter) }}
                    </template>
                </template>
            </el-table-column>
        </template>

        <!-- 空数据自定义 -->
        <template #empty>
            <slot name="empty">
                <div style="padding: 20px; color: #909399">
                    <el-icon>
                        <DocumentDelete />
                    </el-icon>
                    <span>暂无数据</span>
                </div>
            </slot>
        </template>
    </el-table>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { DocumentDelete } from '@element-plus/icons-vue';
import type { PropType } from 'vue';

// --- Props 定义 ---
const props = defineProps({
    // 表头数据
    columns: {
        type: Array as PropType<TableColumn[]>,
        required: true,
        default: () => []
    },
    // 列表数据
    data: {
        type: Array as PropType<any[]>,
        required: true,
        default: () => []
    },
    // 加载状态
    loading: {
        type: Boolean,
        default: true
    },
    // 是否显示多选列
    showSelection: {
        type: Boolean,
        default: false
    },
    // 边框
    border: {
        type: Boolean,
        default: false
    },
    // 树形表格的 row-key
    rowKey: {
        type: String,
        default: 'id'
    },
    // 表格高度（用于内部滚动）
    height: {
        type: String,
        default: '100%'
    }
});

// 计算属性：过滤可见列（show !== false 时显示）
const visibleColumns = computed(() => {
    return props.columns.filter(col => col.show !== false)
});

// --- 类型定义 ---

// 表头列配置
export interface TableColumn {
    prop: string;
    label: string;
    width?: string | number;
    minWidth?: string | number;
    fixed?: 'left' | 'right' | boolean;
    align?: 'left' | 'center' | 'right';
    headerAlign?: 'left' | 'center' | 'right';
    sortable?: boolean | 'custom';
    show?: boolean,
    formatter?: (val: any, row: any) => string;
    render?: (row: any, index: number, col: TableColumn) => any;
}

// --- Emits 定义 ---
const emit = defineEmits(['update:pagination', 'size-change', 'current-change', 'selection-change', 'sort-change']);

// --- Ref ---
const tableRef = ref();

// --- 方法 ---

// 格式化单元格值
const getCellValue = (row: any, prop: string, formatter?: (val: any, row: any) => string) => {
    const val = row[prop];
    if (formatter && typeof formatter === 'function') {
        return formatter(val, row);
    }
    return val ?? '-'; // 空值显示横杠
};

// 多选
const handleSelectionChange = (selection: any[]) => {
    emit('selection-change', selection);
};

// 排序
const handleSortChange = ({ prop, order }: { prop: string; order: string | null }) => {
    emit('sort-change', { prop, order });
};

// 暴露方法给父组件
defineExpose({
    tableRef,
});
</script>

<style scoped>
.table_content {
    --el-table-border-color: #d3d3d3;
    border: 1px solid #d3d3d3;
    border-bottom: none !important;
    width: 100%;
}

.pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
}
</style>