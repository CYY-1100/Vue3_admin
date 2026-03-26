<template>
    <Head :isCollapse="isCollapse" @handleCollapse="isCollapse = !isCollapse"></Head>
    <el-row class="main">
      <Aside :isCollapse="isCollapse" :activeMenu="activeMenu"></Aside>
      <el-main class="content">
        <RouterView/>
      </el-main>
    </el-row>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Head from '@/views/layout/Head.vue'
import Aside from '@/views/layout/Aside.vue'

const isCollapse = ref(false)
const activeMenu = ref('/home')

const route = useRoute()
watch(() => route.path, (newPath) => {
  activeMenu.value = newPath
}, { immediate: true })
</script>

<style scoped>
.main {
  height: calc(100vh - 64px);
  display: grid;
  grid-template-columns: auto 1fr;
}

.content {
  padding: 16px;
}
</style>
