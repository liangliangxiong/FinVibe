import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/store/user';

const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: {
      guestOnly: true,
    },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: {
      requiresAuth: true,
    },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const userStore = useUserStore();

  if (to.meta.guestOnly && userStore.token && !userStore.userInfo) {
    try {
      await userStore.fetchProfile();
    } catch {
      return true;
    }
  }

  if (to.meta.guestOnly && userStore.isLoggedIn) {
    return '/dashboard';
  }

  if (!to.meta.requiresAuth) {
    return true;
  }

  if (!userStore.token) {
    return {
      path: '/login',
      query: {
        redirect: to.fullPath,
      },
    };
  }

  if (!userStore.userInfo) {
    try {
      await userStore.fetchProfile();
    } catch {
      return {
        path: '/login',
        query: {
          redirect: to.fullPath,
        },
      };
    }
  }

  return true;
});

export default router;
