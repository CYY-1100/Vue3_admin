<template>
  <el-col>
    <Head :isCollapse="isCollapse" @handleCollapse="handleCollapse"></Head>
    <el-row class="main">
      <Aside :isCollapse="isCollapse" :activeMenu="activeMenu"></Aside>
      <el-main class="content">
        <router-view />
      </el-main>
    </el-row>
  </el-col>
</template>

<script setup>
import Head from '@/layout/Head.vue'
import Aside from '@/layout/Aside.vue'

// 侧边栏折叠状态
const isCollapse = ref(false)
const activeMenu = ref('/home')

function handleCollapse(val) {
  isCollapse.value = val
}
</script>

<style scoped>
.main {
  height: calc(100vh - 64px);
  display: flex;
  flex-direction: row;
  overflow: hidden; /* 防止出现双重滚动条 */
}

.content {
  height: calc(100vh - 64px);
  flex: 1;
  padding: 16px;
  /* overflow-y: scroll; */
  background-color: rgb(189, 189, 189);
}
</style>
