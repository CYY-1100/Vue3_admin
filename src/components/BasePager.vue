<template>
    <div class="pagination-container">
        <el-pagination 
            v-model:current-page="pagination.currentPage" 
            v-model:page-size="pagination.pageSize"
            :page-sizes="pagination.pageSizes || [10, 20, 50, 100]" 
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper" 
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange" />
    </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';

// --- Props 定义 ---
const props = defineProps({
    pagination: {
        type: Object as PropType<PaginationConfig | null>,
        default: null
    },
});

// --- 类型定义 ---
export interface PaginationConfig {
    currentPage: number;
    pageSize: number;
    total: number;
    pageSizes?: number[];
}

// --- Emits 定义 ---
const emit = defineEmits(['update:pagination', 'size-change', 'current-change']);

// --- 方法 ---
const handleSizeChange = (val: number) => {
    emit('size-change', val);
    if (props.pagination) {
        emit('update:pagination', { ...props.pagination, pageSize: val, currentPage: 1 });
    }
};

const handleCurrentChange = (val: number) => {
    emit('current-change', val);
    if (props.pagination) {
        emit('update:pagination', { ...props.pagination, currentPage: val });
    }
};
</script>

<style scoped>
.pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
}
</style>