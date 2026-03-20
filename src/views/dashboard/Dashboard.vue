<template>
  <div class="dashboard-container">
    <!-- 统计卡片区 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover">
          <div class="card-icon bg-blue">
            <el-icon><User /></el-icon>
          </div>
          <div class="card-content">
            <p class="text-desc">今日访问</p>
            <p class="text-number">12,658</p>
            <p class="text-trend">
              <el-icon :class="trendIconClass"><ArrowUp /></el-icon>
              <span>12%</span>
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover">
          <div class="card-icon bg-green">
            <el-icon><Shop /></el-icon>
          </div>
          <div class="card-content">
            <p class="text-desc">总销售额</p>
            <p class="text-number">¥23,658</p>
            <p class="text-trend">
              <el-icon :class="trendIconClass"><ArrowUp /></el-icon>
              <span>8.2%</span>
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover">
          <div class="card-icon bg-orange">
            <el-icon><Download /></el-icon>
          </div>
          <div class="card-content">
            <p class="text-desc">下载数</p>
            <p class="text-number">1,234</p>
            <p class="text-trend">
              <el-icon :class="trendIconClass"><ArrowDown /></el-icon>
              <span>3.1%</span>
            </p>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover">
          <div class="card-icon bg-purple">
            <el-icon><ChatLineRound /></el-icon>
          </div>
          <div class="card-content">
            <p class="text-desc">待回复</p>
            <p class="text-number">24</p>
            <p class="text-trend">
              <el-icon :class="trendIconClass"><ArrowUp /></el-icon>
              <span>2.5%</span>
            </p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表和列表区 -->
    <el-row :gutter="20" class="main-content">
      <!-- 左侧：访问趋势图 -->
      <el-col :xs="24" :sm="24" :md="16">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <span class="card-title">访问趋势</span>
          </template>
          <div ref="lineChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <!-- 右侧：快捷操作 & 待办事项 -->
      <el-col :xs="24" :sm="24" :md="8">
        <el-row :gutter="20">
          <!-- 快捷操作 -->
          <el-col :span="12">
            <el-card shadow="never" class="quick-actions-card">
              <template #header>
                <span class="card-title">快捷操作</span>
              </template>
              <div class="action-grid">
                <div class="action-item" v-for="action in quickActions" :key="action.title">
                  <div class="action-icon" :style="{ backgroundColor: action.color }">
                    <el-icon><component :is="action.icon" /></el-icon>
                  </div>
                  <p class="action-text">{{ action.title }}</p>
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- 待办事项 -->
          <el-col :span="12">
            <el-card shadow="never" class="todo-card">
              <template #header>
                <span class="card-title">待办事项</span>
                <span class="todo-count">({{ todoList.filter((t) => !t.done).length }})</span>
              </template>
              <el-scrollbar max-height="300px">
                <el-empty v-if="todoList.length === 0" description="暂无待办" :image-size="60" />
                <ul v-else class="todo-list">
                  <li v-for="item in todoList" :key="item.id" class="todo-item">
                    <el-checkbox v-model="item.done" class="todo-checkbox">{{
                      item.title
                    }}</el-checkbox>
                    <el-tag v-if="item.type === 'urgent'" size="small" type="danger">紧急</el-tag>
                  </li>
                </ul>
              </el-scrollbar>
            </el-card>
          </el-col>
        </el-row>
      </el-col>
    </el-row>

    <!-- 底部：用户分布饼图 -->
    <el-row :gutter="20" class="bottom-charts">
      <el-col :span="24">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <span class="card-title">用户分布</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { User, Shop, Download, ChatLineRound, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import * as echarts from 'echarts/core'
import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

// 注册ECharts所需组件
echarts.use([LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

// --- 引用定义 ---
const lineChartRef = ref<HTMLDivElement>()
const pieChartRef = ref<HTMLDivElement>()

// --- 模拟数据 ---
const quickActions = [
  { title: '新增用户', icon: 'User', color: '#409EFF' },
  { title: '发布文章', icon: 'EditPen', color: '#67C23A' },
  { title: '系统设置', icon: 'Setting', color: '#E6A23C' },
  { title: '数据导出', icon: 'Download', color: '#F56C6C' },
  { title: '在线客服', icon: 'ChatDotSquare', color: '#909399' },
  { title: '文件管理', icon: 'FolderOpened', color: '#409EFF' },
]

const todoList = ref([
  { id: 1, title: '修复登录页面样式问题', done: false, type: 'urgent' },
  { id: 2, title: '审核新提交的文章', done: true, type: '' },
  { id: 3, title: '回复用户咨询邮件', done: false, type: '' },
  { id: 4, title: '备份服务器数据', done: false, type: 'urgent' },
  { id: 5, title: '更新产品文档', done: false, type: '' },
])

// --- 计算属性 ---
const trendIconClass = computed(() => {
  return (isUp: boolean = true) => ({
    'text-up': isUp,
    'text-down': !isUp,
  })
})

// --- 图表初始化 ---
onMounted(() => {
  initLineChart()
  initPieChart()
})

const initLineChart = () => {
  if (!lineChartRef.value) return
  const chart = echarts.init(lineChartRef.value)
  chart.setOption({
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '访问量',
        data: [120, 132, 101, 134, 90, 230, 210],
        type: 'line',
        smooth: true,
        areaStyle: {},
        itemStyle: { color: '#409EFF' },
      },
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
  })
  window.addEventListener('resize', () => chart.resize())
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  const chart = echarts.init(pieChartRef.value)
  chart.setOption({
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '用户来源',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 1048, name: '搜索引擎' },
          { value: 735, name: '直接访问' },
          { value: 580, name: '社交媒体' },
          { value: 484, name: '广告链接' },
          { value: 300, name: '其他' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
  })
  window.addEventListener('resize', () => chart.resize())
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f5f7f9;
  min-height: 100%;
  box-sizing: border-box;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-2px);
  transition: all 0.3s ease;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  position: absolute;
  /* right: -20px;
  top: -20px; */
}

.bg-blue {
  background-color: #409eff;
}
.bg-green {
  background-color: #67c23a;
}
.bg-orange {
  background-color: #e6a23c;
}
.bg-purple {
  background-color: #909399;
}

.card-content {
  flex: 1;
  text-align: right;
  padding-right: 20px;
}

.text-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.text-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 5px 0;
}

.text-trend {
  font-size: 12px;
  margin: 0;
}

.text-up {
  color: #67c23a;
}

.text-down {
  color: #f56c6c;
}

.main-content {
  margin-bottom: 20px;
}

.bottom-charts {
  margin-bottom: 20px;
}

.chart-card,
.quick-actions-card,
.todo-card {
  height: 400px;
  overflow: hidden;
}

.card-title {
  font-weight: 500;
  color: #303133;
}

.todo-count {
  color: #909399;
  font-size: 14px;
  margin-left: 5px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  text-align: center;
}

.action-item {
  cursor: pointer;
  transition: transform 0.2s;
}

.action-item:hover {
  transform: scale(1.05);
}

.action-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  margin: 0 auto 10px;
}

.action-text {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.todo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.todo-checkbox :deep(.el-checkbox__label) {
  word-break: break-all;
}

.chart-container {
  width: 100%;
  height: 320px;
}
</style>
