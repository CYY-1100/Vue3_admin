<template>
  <div class="system-info-container">
    <!-- 信息概览卡片 -->
    <el-card shadow="never" class="overview-card">
      <template #header>
        <div class="card-header">
          <span>系统信息概览</span>
        </div>
      </template>
      <el-descriptions :column="2" border class="overview-descriptions">
        <el-descriptions-item label="服务器名称">{{ systemInfo.serverName }}</el-descriptions-item>
        <el-descriptions-item label="操作系统"
          >{{ systemInfo.osName }} {{ systemInfo.osArch }}</el-descriptions-item
        >

        <el-descriptions-item label="Java版本">{{ systemInfo.javaVersion }}</el-descriptions-item>
        <el-descriptions-item label="Java路径">{{ systemInfo.javaHome }}</el-descriptions-item>

        <el-descriptions-item label="主机IP">{{ systemInfo.hostIp }}</el-descriptions-item>
        <el-descriptions-item label="系统架构">{{ systemInfo.osArch }}</el-descriptions-item>

        <el-descriptions-item label="CPU核心数">{{ systemInfo.cpuNum }}</el-descriptions-item>
        <el-descriptions-item label="CPU使用率">
          <el-progress
            :percentage="Number(systemInfo.cpuUsage)"
            :color="progressColor(Number(systemInfo.cpuUsage))"
            :show-text="false"
          />
          <span class="progress-text">{{ systemInfo.cpuUsage }}%</span>
        </el-descriptions-item>

        <el-descriptions-item label="总内存">
          <span class="memory-value">{{ systemInfo.totalMem }} G</span>
        </el-descriptions-item>
        <el-descriptions-item label="已用内存">
          <el-progress
            :percentage="Number(systemInfo.usedMemRate)"
            :color="progressColor(Number(systemInfo.usedMemRate))"
            :show-text="false"
          />
          <span class="progress-text"
            >{{ systemInfo.usedMem }} / {{ systemInfo.totalMem }} G ({{
              systemInfo.usedMemRate
            }}%)</span
          >
        </el-descriptions-item>

        <el-descriptions-item label="JVM总内存"
          >{{ systemInfo.jvmTotalMem }} M</el-descriptions-item
        >
        <el-descriptions-item label="JVM已用内存">
          <el-progress
            :percentage="Number(systemInfo.jvmUsedRate)"
            :color="progressColor(Number(systemInfo.jvmUsedRate))"
            :show-text="false"
          />
          <span class="progress-text"
            >{{ systemInfo.jvmUsedMem }} / {{ systemInfo.jvmTotalMem }} M ({{
              systemInfo.jvmUsedRate
            }}%)</span
          >
        </el-descriptions-item>

        <el-descriptions-item label="启动时间">{{ systemInfo.startTime }}</el-descriptions-item>
        <el-descriptions-item label="运行时长">{{ systemInfo.runTime }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never" class="table-card">
      <!-- 功能区 -->
      <el-row justify="space-between" class="table-header">
        <span>
          <el-button type="primary" size="small" @click="loadSystemInfo">
            <el-icon style="margin-right: 4px"><Refresh /></el-icon>刷新
          </el-button>
        </span>
        <span> 数据更新于: {{ updateTime }} </span>
      </el-row>

      <!-- 详细信息表格 -->
      <el-table
        :data="memoryDetailData"
        v-loading="loading"
        :stripe="true"
        class="table-content"
        highlight-current-row
      >
        <el-table-column prop="name" label="内存区名称" min-width="150" />
        <el-table-column prop="initSize" label="初始大小(M)" width="120" align="center" />
        <el-table-column prop="maxSize" label="最大容量(M)" width="120" align="center" />
        <el-table-column prop="usedSize" label="已用大小(M)" width="120" align="center" />
        <el-table-column prop="usageRate" label="使用率" width="120" align="center">
          <template #default="scope">
            <el-progress
              :percentage="Number(scope.row.usageRate)"
              :color="progressColor(Number(scope.row.usageRate))"
              :stroke-width="10"
              :show-text="false"
            />
            <span>{{ scope.row.usageRate }}%</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

// 状态定义
const loading = ref(false)
const updateTime = ref('')
const timer = ref()

// 模拟系统信息数据
const systemInfo = reactive({
  serverName: 'localhost',
  osName: 'Linux',
  osArch: 'amd64',
  javaVersion: '1.8.0_322',
  javaHome: '/usr/lib/jvm/java-8-openjdk-amd64',
  hostIp: '192.168.1.100',
  cpuNum: 8,
  cpuUsage: '23.5',
  totalMem: '15.6',
  usedMem: '8.2',
  usedMemRate: '52.6',
  jvmTotalMem: '4096',
  jvmUsedMem: '1205',
  jvmUsedRate: '29.4',
  startTime: '2026-03-20 09:15:30',
  runTime: '72小时 9分钟',
})

// 模拟内存详细数据
const memoryDetailData = ref([
  { name: 'Eden Space', initSize: 655360, maxSize: 1368064, usedSize: 302456, usageRate: '22.1' },
  { name: 'Survivor Space 0', initSize: 81920, maxSize: 81920, usedSize: 2345, usageRate: '2.9' },
  { name: 'Survivor Space 1', initSize: 81920, maxSize: 81920, usedSize: 0, usageRate: '0.0' },
  { name: 'Tenured Gen', initSize: 1638400, maxSize: 3495296, usedSize: 899876, usageRate: '25.7' },
  { name: 'Metaspace', initSize: 0, maxSize: -1, usedSize: 123456, usageRate: '100.0' },
])

// 根据百分比返回进度条颜色
const progressColor = (percentage: number) => {
  if (percentage > 80) {
    return '#f56c6c' // 红色
  } else if (percentage > 50) {
    return '#e6a23c' // 黄色
  } else {
    return '#67c23a' // 绿色
  }
}

// 模拟加载数据
const loadSystemInfo = () => {
  loading.value = true
  // 模拟API请求延迟
  setTimeout(() => {
    // 更新模拟数据
    systemInfo.cpuUsage = (Math.random() * 100).toFixed(1)
    systemInfo.usedMemRate = (Math.random() * 100).toFixed(1)
    systemInfo.jvmUsedRate = (Math.random() * 100).toFixed(1)

    memoryDetailData.value.forEach((item) => {
      item.usageRate = (Math.random() * 100).toFixed(1)
      item.usedSize = Math.round((Number(item.maxSize) * Number(item.usageRate)) / 100)
    })

    updateTime.value = new Date().toLocaleString()
    loading.value = false
  }, 500)
}

onMounted(() => {
  loadSystemInfo() // 初始加载
  // 设置定时器，每5秒更新一次数据
  timer.value = setInterval(() => {
    loadSystemInfo()
  }, 5000)
})

onUnmounted(() => {
  // 组件卸载时清除定时器
  if (timer.value) {
    clearInterval(timer.value)
  }
})
</script>

<style scoped>
.system-info-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  box-sizing: border-box;
}

.overview-card {
  margin-bottom: 15px;
}

.card-header {
  font-weight: bold;
}

.overview-descriptions {
  --el-descriptions-item-bordered-label-bg-color: var(--el-fill-color-light);
}

:deep(.overview-descriptions .el-descriptions-item__label) {
  width: 120px;
  font-weight: normal;
}

:deep(.overview-descriptions .el-descriptions-item__content) {
  background-color: var(--el-bg-color);
  padding: 8px 12px !important;
}

.progress-text {
  margin-left: 10px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.memory-value {
  font-family: monospace;
  font-weight: bold;
  color: var(--el-color-primary);
}

.table-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  height: 32px;
}

:deep(.table-content) {
  --el-table-border-color: #d3d3d3;
  border: 1px solid #d3d3d3;
  border-bottom: none !important;
  width: 100%;
  flex: 1;
  overflow: auto;
}
</style>
