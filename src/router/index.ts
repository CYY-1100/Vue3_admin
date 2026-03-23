import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/login',
      beforeEnter: (to, from) => {
        if (localStorage.getItem('username')) {
          return '/home'
        }
      },
      component: () => import('@/views/Login.vue'),
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('@/views/Home.vue'),
      children: [
        {
          path: '/home',
          name: 'dashboard',
          component: () => import('@/views/comm/dashboard/Dashboard.vue'),
        },
        // -------------------------------------------------------admin--------------------------------------------------
        // 用户管理
        {
          path: '/user/station',
          name: 'station',
          component: () => import('@/views/admin/station/Station.vue'),
        },
        {
          path: '/user/list',
          name: 'users',
          component: () => import('@/views/admin/user/User.vue'),
        },
        {
          path: '/user/table',
          name: 'userTable',
          component: () => import('@/views/admin/user/UserTable.vue'),
        },
        {
          path: '/user/dept',
          name: 'dept',
          component: () => import('@/views/admin/dept/Dept.vue'),
        },
        {
          path: '/user/role',
          name: 'role',
          component: () => import('@/views/admin/role/Role.vue'),
        },
        // 日志管理
        {
          path: '/log/list',
          name: 'operLog',
          component: () => import('@/views/admin/log/operLog/Oper.vue'),
        },
        {
          path: '/log/user',
          name: 'loginLog',
          component: () => import('@/views/admin/log/loginLog/LoginLog.vue'),
        },
        // 通知公告
        {
          path: '/notice/notice',
          name: 'notice',
          component: () => import('@/views/admin/notice/Notice.vue'),
        },
        {
          path: '/notice/list',
          name: 'announcement',
          component: () => import('@/views/admin/announcement/Announcement.vue'),
        },
        // -------------------------------------------------------master--------------------------------------------------
        // 服务监控
        {
          path: '/monitor/server',
          name: 'server',
          component: () => import('@/views/master/server/Server.vue'),
        },
        // 数据字典
        {
          path: '/setting/dict',
          name: 'dict',
          component: () => import('@/views/master/dict/Dict.vue'),
        },
        // 参数配置
        {
          path: '/setting/param',
          name: 'param',
          component: () => import('@/views/master/param/Param.vue'),
        },
        // 菜单列表
        {
          path: '/auth/menu',
          name: 'menu',
          component: () => import('@/views/master/menu/Menu.vue'),
        },
      ],
    },
  ],
})

export default router
