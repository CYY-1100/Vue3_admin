import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
      beforeEnter: (to, from, next) => {
        if (localStorage.getItem('token')) {
          next('/home')
        } else {
          next('/login')
        }
      },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/Login.vue'),
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('@/views/home/Home.vue'),
      children: [
        {
          path: '/home',
          name: 'dashboard',
          component: () => import('@/views/dashboard/Dashboard.vue'),
        },
        // 用户管理
        {
          path: '/user/list',
          name: 'users',
          component: () => import('@/views/user/User.vue'),
        },
        {
          path: '/user/role',
          name: 'role',
          component: () => import('@/views/role/Role.vue'),
        },
        {
          path: '/user/dept',
          name: 'dept',
          component: () => import('@/views/dept/Dept.vue'),
        },
        // 日志管理
        {
          path: '/log/list',
          name: 'operLog',
          component: () => import('@/views/log/operLog/Oper.vue'),
        },
        {
          path: '/log/user',
          name: 'loginLog',
          component: () => import('@/views/log/loginLog/LoginLog.vue'),
        },
        // 通知公告
        {
          path: '/notice/notice',
          name: 'notice',
          component: () => import('@/views/notice/Notice.vue'),
        },
        {
          path: '/notice/list',
          name: 'announcement',
          component: () => import('@/views/announcement/Announcement.vue'),
        },
        // 系统设置
        {
          path: '/setting/dict',
          name: 'dict',
          component: () => import('@/views/dict/Dict.vue'),
        },
        {
          path: '/setting/param',
          name: 'param',
          component: () => import('@/views/param/Param.vue'),
        },
        //
        {
          path: '/auth/menu',
          name: 'menu',
          component: () => import('@/views/menu/Menu.vue'),
        },
      ],
    },
  ],
})

export default router
