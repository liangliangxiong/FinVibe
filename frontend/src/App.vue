<template>
  <RouterView />
</template>

<script setup>
import { onMounted } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { useUserStore } from '@/store/user';

const route = useRoute();
const userStore = useUserStore();

// 应用初始化或刷新页面时，如果本地存在 token，则尝试刷新用户资料。
// 路由守卫也会兜底处理受保护页面，这里让页面首屏状态更自然。
onMounted(async () => {
  if (userStore.token && !userStore.userInfo && route.meta.requiresAuth) {
    await userStore.fetchProfile();
  }
});
</script>
