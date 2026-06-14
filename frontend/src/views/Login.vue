<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="brand-block">
        <div class="brand-mark">F</div>
        <h1>FinVibe</h1>
        <p>清爽、克制、可持续的资产管理体验。</p>
      </div>

      <CommonCard class="login-card">
        <ElTabs v-model="activeMode" stretch class="auth-tabs">
          <ElTabPane label="登录" name="login">
            <ElForm
              ref="loginFormRef"
              :model="loginForm"
              :rules="loginRules"
              label-position="top"
              @submit.prevent="handleLogin"
            >
              <ElFormItem label="用户名" prop="username">
                <ElInput v-model.trim="loginForm.username" placeholder="请输入用户名" />
              </ElFormItem>

              <ElFormItem label="密码" prop="password">
                <ElInput
                  v-model="loginForm.password"
                  placeholder="请输入密码"
                  show-password
                  type="password"
                />
              </ElFormItem>

              <ElButton
                class="submit-button"
                type="primary"
                :loading="loading"
                native-type="submit"
              >
                登录并进入主页
              </ElButton>
            </ElForm>
          </ElTabPane>

          <ElTabPane label="注册" name="register">
            <ElForm
              ref="registerFormRef"
              :model="registerForm"
              :rules="registerRules"
              label-position="top"
              @submit.prevent="handleRegister"
            >
              <ElFormItem label="用户名" prop="username">
                <ElInput v-model.trim="registerForm.username" placeholder="设置登录用户名" />
              </ElFormItem>

              <ElFormItem label="昵称" prop="nickname">
                <ElInput v-model.trim="registerForm.nickname" placeholder="可选，用于首页展示" />
              </ElFormItem>

              <ElFormItem label="密码" prop="password">
                <ElInput
                  v-model="registerForm.password"
                  placeholder="设置登录密码"
                  show-password
                  type="password"
                />
              </ElFormItem>

              <ElFormItem label="确认密码" prop="confirmPassword">
                <ElInput
                  v-model="registerForm.confirmPassword"
                  placeholder="再次输入密码"
                  show-password
                  type="password"
                />
              </ElFormItem>

              <ElButton
                class="submit-button"
                type="primary"
                :loading="loading"
                native-type="submit"
              >
                注册并进入主页
              </ElButton>
            </ElForm>
          </ElTabPane>
        </ElTabs>
      </CommonCard>
    </section>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import CommonCard from '@/components/CommonCard.vue';
import { useUserStore } from '@/store/user';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const activeMode = ref('login');
const loginFormRef = ref(null);
const registerFormRef = ref(null);
const loading = ref(false);

const loginForm = reactive({
  username: '',
  password: '',
});

const registerForm = reactive({
  username: '',
  nickname: '',
  password: '',
  confirmPassword: '',
});

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请再次输入密码'));
    return;
  }

  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'));
    return;
  }

  callback();
};

const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 50, message: '用户名长度需为 2-50 个字符', trigger: 'blur' },
  ],
  nickname: [{ max: 50, message: '昵称最多 50 个字符', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }],
};

const handleLogin = async () => {
  await loginFormRef.value?.validate();
  loading.value = true;

  try {
    await userStore.login(loginForm);
    ElMessage.success('登录成功');
    router.replace(route.query.redirect || '/dashboard');
  } finally {
    loading.value = false;
  }
};

const handleRegister = async () => {
  await registerFormRef.value?.validate();
  loading.value = true;

  try {
    await userStore.register({
      username: registerForm.username,
      password: registerForm.password,
      nickname: registerForm.nickname || null,
    });

    await userStore.login({
      username: registerForm.username,
      password: registerForm.password,
    });

    ElMessage.success('注册成功');
    router.replace(route.query.redirect || '/dashboard');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="scss">
.login-page {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 32px 16px;
  background:
    radial-gradient(circle at 12% 18%, rgb(95 133 117 / 10%), transparent 30%),
    linear-gradient(135deg, #f8f9fa 0%, #eef4f1 100%);
}

.login-panel {
  display: grid;
  width: min(920px, 100%);
  grid-template-columns: minmax(0, 1fr) 420px;
  gap: 40px;
  align-items: center;
}

.brand-block h1 {
  margin: 22px 0 12px;
  color: #1f2d2a;
  font-size: 48px;
  line-height: 1;
}

.brand-block p {
  max-width: 420px;
  margin: 0;
  color: #68766f;
  font-size: 16px;
  line-height: 1.8;
}

.brand-mark {
  display: grid;
  width: 64px;
  height: 64px;
  place-items: center;
  border-radius: 18px;
  color: #fff;
  background: #5f8575;
  box-shadow: 0 18px 36px rgb(95 133 117 / 24%);
  font-size: 28px;
  font-weight: 800;
}

.login-card {
  width: 100%;
}

.submit-button {
  width: 100%;
  height: 44px;
  margin-top: 8px;
}

.auth-tabs :deep(.el-tabs__header) {
  margin-bottom: 22px;
}

.auth-tabs :deep(.el-tabs__item) {
  height: 42px;
  color: #73807b;
  font-size: 16px;
  font-weight: 700;
}

.auth-tabs :deep(.el-tabs__item.is-active) {
  color: var(--finvibe-primary);
}

.auth-tabs :deep(.el-tabs__active-bar) {
  height: 3px;
  border-radius: 999px;
}

@media (max-width: 760px) {
  .login-panel {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .brand-block h1 {
    font-size: 38px;
  }
}
</style>
