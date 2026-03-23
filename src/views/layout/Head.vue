<template>
  <el-row justify="space-between" class="layout-header">
    <el-row class="head_left">
      <el-icon class="collapse-icon" @click="handleCollapse()">
        <component :is="isCollapse ? 'Expand' : 'Fold'" />
      </el-icon>
      <span class="logo-text">XXX信息管理系统</span>
    </el-row>

    <el-dropdown @command="handleCommand">
      <span class="user-info">
        <el-avatar
          :size="32"
          src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
        />
        <span class="username">{{ username }}</span>
        <el-icon color="#fff"><ArrowDown /></el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="info">个人中心</el-dropdown-item>
          <el-dropdown-item command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </el-row>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()

const props = defineProps({
  isCollapse: {
    type: Boolean,
    required: true,
  },
})

let username = localStorage.getItem('username')

function handleCommand(cmd: string) {
  switch (cmd) {
    case 'info':
      logOut()
      break
    case 'logout':
      logOut()
      break
  }
}

// 1. 定义 emit (支持数组或对象类型验证)
const emit = defineEmits(['handleCollapse'])
function handleCollapse() {
  emit('handleCollapse', !props.isCollapse)
}

function logOut() {
  localStorage.clear()
  router.push('/login')
}
</script>

<style scoped>
.layout-header {
  width: 100vw;
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  color: #fff;
  background-color: #304156;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.collapse-icon {
  font-size: 20px;
  cursor: pointer;
  transition: transform 0.3s;
  margin-right: 8px;
}

.collapse-icon:hover {
  transform: scale(1.1);
}

.logo-text {
  font-size: 24px;
  font-weight: bold;
}

.head_left {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 4px;
}

.username {
  margin-left: 4px;
  font-size: 14px;
  color: #fff;
}
</style>
