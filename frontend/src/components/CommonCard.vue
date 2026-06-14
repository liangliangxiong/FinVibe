<template>
  <ElCard
    v-loading="loading"
    class="common-card"
    :body-style="{ padding: '0' }"
    shadow="never"
  >
    <div class="common-card__accent" :style="{ backgroundColor: color }" />

    <div class="common-card__inner">
      <header v-if="title || $slots.header" class="common-card__header">
        <slot name="header">
          <h3 class="common-card__title">{{ title }}</h3>
        </slot>
      </header>

      <div class="common-card__content">
        <!--
          复用示例：
          <CommonCard title="现金账户" :color="account.color" :loading="loading">
            <AccountSummary :account="account" />
          </CommonCard>

          约定：资产账户卡片的 color 应优先读取后端 accounts.color 字段，
          让视觉主题由数据驱动，避免前端写死账户颜色。
        -->
        <slot />
      </div>
    </div>
  </ElCard>
</template>

<script setup>
// 纯 JavaScript 版本，使用 Vue 3 <script setup>。
defineProps({
  title: {
    type: String,
    default: '',
  },
  color: {
    type: String,
    default: '#5F8575',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});
</script>

<style scoped lang="scss">
.common-card {
  position: relative;
  overflow: hidden;
  border: 1px solid rgb(95 133 117 / 10%);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 16px 40px rgb(47 70 61 / 8%);
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    border-color 180ms ease;
}

.common-card:hover {
  border-color: rgb(95 133 117 / 16%);
  box-shadow: 0 20px 48px rgb(47 70 61 / 11%);
  transform: translateY(-2px) scale(1.005);
}

.common-card__accent {
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
}

.common-card__inner {
  padding: 24px;
}

.common-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.common-card__title {
  margin: 0;
  color: #213630;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.3;
}

.common-card__content {
  color: #43534e;
  font-size: 14px;
  line-height: 1.7;
}
</style>
