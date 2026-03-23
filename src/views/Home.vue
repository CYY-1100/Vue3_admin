<template>
  <el-col>
    <Head :isCollapse="isCollapse" @handleCollapse="handleCollapse"></Head>
    <el-row class="main">
      <Aside :isCollapse="isCollapse" :activeMenu="activeMenu"></Aside>
      <el-main class="content">
        <RouterView />
      </el-main>
    </el-row>
  </el-col>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Head from '@/views/layout/Head.vue'
import Aside from '@/views/layout/Aside.vue'

const isCollapse = ref(false)
const route = useRoute()
const activeMenu = ref('/home')

watch(() => route.path, (newPath) => {
  activeMenu.value = newPath
}, { immediate: true })

function handleCollapse(val: boolean) {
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
