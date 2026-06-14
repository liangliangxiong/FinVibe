import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './styles/global.scss';

// 前端入口：Vue App -> Pinia 状态 -> Router 路由。
// Element Plus 采用自动按需引入：页面中直接使用 ElButton、ElForm、ElCard 等组件。
const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount('#app');
