<template>
  <el-aside :width="isCollapse ? '64px' : '240px'" class="layout-aside">
    <el-menu :default-active="activeMenu" class="side-menu" :collapse="isCollapse" background-color="#304156"
      text-color="#bfcbd9" active-text-color="#409EFF" :unique-opened="true" router>
      <el-menu-item index="/home">
        <el-icon>
          <House />
        </el-icon>
        <template #title>首页</template>
      </el-menu-item>

      <template v-for="item in menuList" :key="item.index">
        <el-menu-item :index="item.index" v-if="!item.children" :key="item.index">
          <el-icon v-if="item.icon">
            <component :is="item.icon" />
          </el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>

        <el-sub-menu :index="item.index" v-if="item.children" :key="item.index">
          <template #title><el-icon v-if="item.icon">
              <component :is="item.icon" />
            </el-icon>
            <span>
              {{ item.title }}
            </span></template>
          <el-menu-item v-for="child in item.children" :index="child.index" :key="child.index">
            <el-icon v-if="child.icon">
              <component :is="child.icon" />
            </el-icon>

            <template #title><span>
                {{ child.title }}
              </span></template>
          </el-menu-item>
        </el-sub-menu>
      </template>
    </el-menu>
  </el-aside>
</template>

<script setup>
import { onBeforeMount } from 'vue'
const props = defineProps({
  isCollapse: {
    type: Boolean,
    required: true,
  },
  activeMenu: {
    type: String,
    required: true,
  },
})


let menuList = []

onBeforeMount(() => {
  let username = localStorage.getItem('username')
  if (username == 'admin') {
    menuList = [
      {
        title: '模板',
        icon: 'Aim',
        index: '/template',
      },
      {
        title: '部门管理',
        index: '/dept',
        icon: 'Aim',
        children: [
          {
            title: '部门列表',
            index: '/dept/dept',
          },
          {
            title: '岗位列表',
            index: '/dept/station',
          },
        ],
      },
      {
        title: '用户管理',
        index: '/user',
        icon: 'User',
        children: [
          {
            title: '角色列表',
            index: '/user/role',
          },
          {
            title: '用户列表',
            index: '/user/user_list',
          },
          {
            title: '在线用户',
            index: '/user/user_online',
          },
        ],
      },
      {
        title: '日志管理',
        index: '/log',
        icon: 'Document',
        children: [
          {
            title: '操作日志',
            index: '/log/list',
          },
          {
            title: '登录日志',
            index: '/log/user',
          },
        ],
      },
      {
        title: '通知公告',
        index: '/notice',
        icon: 'Notification',
        children: [
          {
            title: '通知列表',
            index: '/notice/notice',
          },
          {
            title: '公告列表',
            index: '/notice/list',
          },
        ],
      },
    ]
  } else if (username == 'master') {
    menuList = [
      {
        title: '系统监控',
        index: '/monitor',
        icon: 'Monitor',
        children: [
          {
            title: '服务监控',
            index: '/monitor/server',
          },
          {
            title: '缓存监控',
            index: '/monitor/redis',
          },
          {
            title: '定时任务',
            index: '/monitor/task',
          },
        ],
      },
      {
        title: '系统设置',
        index: '/settings',
        icon: 'Key',
        children: [
          {
            title: '参数配置',
            index: '/setting/param',
          },
          {
            title: '数据字典',
            index: '/setting/dict',
          },
          {
            title: '菜单列表',
            index: '/auth/menu',
          },
        ],
      }
    ]
  }
})
</script>

<style scoped>
.layout-aside {
  background-color: #304156;
  transition: width 0.3s;
  /* 菜单名称太长, 会有横向滚动条 */
  overflow-x: hidden;
}

.side-menu {
  border-right: none;
}
</style>
