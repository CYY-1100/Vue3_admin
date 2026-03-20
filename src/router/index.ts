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
          redirect: '/user/role',
        },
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
      ],
    },
  ],
})

export default router
