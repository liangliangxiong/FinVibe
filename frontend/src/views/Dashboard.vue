<template>
  <main class="dashboard-page" v-loading="financeStore.loading">
    <div class="page-shell dashboard-shell">
      <header class="topbar">
        <div class="profile-block">
          <ElAvatar :size="48" :src="userStore.userInfo?.avatar">
            {{ avatarText }}
          </ElAvatar>
          <div>
            <p class="eyebrow">{{ greeting }}</p>
            <h1>{{ displayName }}，欢迎回来</h1>
          </div>
        </div>

        <div class="topbar-actions">
          <ElButton :icon="Plus" type="primary" @click="openTransactionDialog">
            快捷记账
          </ElButton>
          <ElButton :icon="FolderAdd" plain @click="openAccountDialog()">添加账户</ElButton>
          <ElButton :icon="SwitchButton" plain @click="handleLogout">退出登录</ElButton>
        </div>
      </header>

      <section class="summary-grid">
        <CommonCard title="总资产" color="#5F8575">
          <div class="metric-value positive">{{ money(financeStore.summary.totalAssets) }}</div>
          <p class="metric-note">非信用账户余额合计</p>
        </CommonCard>
        <CommonCard title="总负债" color="#C96F63">
          <div class="metric-value danger">{{ money(financeStore.summary.totalLiabilities) }}</div>
          <p class="metric-note">信用账户欠款合计</p>
        </CommonCard>
        <CommonCard title="净资产" color="#C79A54">
          <div class="metric-value">{{ money(financeStore.summary.netAssets) }}</div>
          <p class="metric-note">总资产 - 总负债</p>
        </CommonCard>
      </section>

      <section class="section-block">
        <div class="section-heading">
          <div>
            <p class="eyebrow">账户卡片</p>
            <h2>我的钱包</h2>
          </div>
          <ElButton :icon="FolderAdd" type="primary" plain @click="openAccountDialog()">
            新建账户
          </ElButton>
        </div>

        <ElEmpty v-if="!financeStore.accounts.length" description="还没有账户，先添加一个钱包吧" />
        <div v-else class="account-grid">
          <CommonCard
            v-for="account in financeStore.accounts"
            :key="account.id"
            :title="account.name"
            :color="account.color"
          >
            <div class="account-card">
              <div>
                <ElTag effect="plain" :color="softColor(account.color)">
                  {{ accountTypeLabel(account.type) }}
                </ElTag>
                <div class="account-balance">{{ money(account.balance) }}</div>
                <p>{{ account.currency || 'CNY' }}</p>
              </div>

              <div class="card-actions">
                <ElButton :icon="Edit" circle plain @click="openAccountDialog(account)" />
                <ElButton :icon="Delete" circle plain type="danger" @click="handleDeleteAccount(account)" />
              </div>
            </div>
          </CommonCard>
        </div>
      </section>

      <section class="analysis-grid">
        <CommonCard title="本月收支漏斗" color="#5F8575">
          <div class="cashflow-grid">
            <div>
              <span>收入</span>
              <strong class="positive">{{ money(financeStore.analytics.cashflow.income) }}</strong>
            </div>
            <div>
              <span>支出</span>
              <strong class="danger">{{ money(financeStore.analytics.cashflow.expense) }}</strong>
            </div>
            <div>
              <span>结余</span>
              <strong>{{ money(financeStore.analytics.cashflow.balance) }}</strong>
            </div>
          </div>
          <ElProgress
            :percentage="financeStore.analytics.cashflow.budgetUsedPercent"
            :stroke-width="12"
            color="#5F8575"
          />
        </CommonCard>

        <CommonCard title="消费分类结构" color="#B879A8">
          <div v-if="pieSegments.length" class="pie-panel">
            <div class="donut" :style="{ background: donutBackground }" />
            <div class="legend-list">
              <div v-for="item in pieSegments" :key="item.name" class="legend-row">
                <span :style="{ backgroundColor: item.color }" />
                <p>{{ item.name }}</p>
                <strong>{{ item.percent }}%</strong>
              </div>
            </div>
          </div>
          <ElEmpty v-else description="本月暂无支出分类数据" />
        </CommonCard>

        <CommonCard title="净资产趋势" color="#6D8EC4">
          <svg class="line-chart" viewBox="0 0 520 180" role="img">
            <polyline class="line-fill" :points="trendFillPoints" />
            <polyline class="line-stroke" :points="trendLinePoints" />
            <g v-for="point in trendPoints" :key="point.month">
              <circle :cx="point.x" :cy="point.y" r="4" />
              <text :x="point.x" y="172">{{ point.month.slice(5) }}</text>
            </g>
          </svg>
        </CommonCard>

        <CommonCard title="大额消费排行榜" color="#C96F63">
          <div v-if="financeStore.analytics.topExpenses.length" class="rank-list">
            <div v-for="(bill, index) in financeStore.analytics.topExpenses" :key="bill.id" class="rank-row">
              <span>{{ index + 1 }}</span>
              <div>
                <strong>{{ bill.category?.name || '未分类' }}</strong>
                <p>{{ bill.account?.name }} · {{ formatDate(bill.occurredAt) }}</p>
              </div>
              <b>{{ money(bill.amount) }}</b>
            </div>
          </div>
          <ElEmpty v-else description="本月暂无大额支出" />
        </CommonCard>
      </section>

      <section class="section-block">
        <div class="section-heading">
          <div>
            <p class="eyebrow">流水记录</p>
            <h2>账单明细</h2>
          </div>
          <div class="filters">
            <ElDatePicker
              v-model="financeStore.filters.month"
              type="month"
              value-format="YYYY-MM"
              placeholder="选择月份"
              @change="refreshByFilters"
            />
            <ElSelect
              v-model="financeStore.filters.type"
              clearable
              placeholder="全部类型"
              @change="refreshByFilters"
            >
              <ElOption label="收入" value="INCOME" />
              <ElOption label="支出" value="EXPENSE" />
            </ElSelect>
            <ElButton :icon="Collection" plain @click="categoryDialogVisible = true">
              分类管理
            </ElButton>
          </div>
        </div>

        <ElTable :data="financeStore.transactions" class="bill-table">
          <ElTableColumn label="时间" width="150">
            <template #default="{ row }">{{ formatDate(row.occurredAt) }}</template>
          </ElTableColumn>
          <ElTableColumn label="类型" width="90">
            <template #default="{ row }">
              <ElTag :type="row.type === 'INCOME' ? 'success' : 'danger'" effect="plain">
                {{ row.type === 'INCOME' ? '收入' : '支出' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="分类">
            <template #default="{ row }">{{ row.category?.name || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn label="账户">
            <template #default="{ row }">{{ row.account?.name || '-' }}</template>
          </ElTableColumn>
          <ElTableColumn label="备注" prop="note" />
          <ElTableColumn label="金额" align="right" width="140">
            <template #default="{ row }">
              <strong :class="row.type === 'INCOME' ? 'positive' : 'danger'">
                {{ row.type === 'INCOME' ? '+' : '-' }}{{ money(row.amount) }}
              </strong>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" width="90" align="right">
            <template #default="{ row }">
              <ElButton :icon="Delete" link type="danger" @click="handleDeleteTransaction(row)" />
            </template>
          </ElTableColumn>
        </ElTable>

        <ElPagination
          class="pagination"
          background
          layout="prev, pager, next"
          :current-page="financeStore.pagination.page"
          :page-size="financeStore.pagination.pageSize"
          :total="financeStore.pagination.total"
          @current-change="financeStore.setPage"
        />
      </section>
    </div>

    <ElDialog v-model="accountDialogVisible" :title="accountForm.id ? '编辑账户' : '添加账户'" width="460px">
      <ElForm :model="accountForm" label-position="top">
        <ElFormItem label="账户名称">
          <ElInput v-model.trim="accountForm.name" placeholder="例如：支付宝、招商银行卡" />
        </ElFormItem>
        <ElFormItem label="账户类型">
          <ElSelect v-model="accountForm.type">
            <ElOption v-for="item in accountTypes" :key="item.value" :label="item.label" :value="item.value" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="余额">
          <ElInputNumber v-model="accountForm.balance" :precision="2" :step="100" class="full-control" />
        </ElFormItem>
        <ElFormItem label="主题色">
          <ElColorPicker v-model="accountForm.color" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="accountDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitAccount">保存</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="transactionDialogVisible" title="快捷记账" width="520px">
      <ElForm :model="transactionForm" label-position="top">
        <ElFormItem label="类型">
          <ElSegmented v-model="transactionForm.type" :options="transactionTypes" />
        </ElFormItem>
        <ElFormItem label="金额">
          <ElInputNumber v-model="transactionForm.amount" :min="0.01" :precision="2" class="full-control" />
        </ElFormItem>
        <ElFormItem label="账户">
          <ElSelect v-model="transactionForm.accountId" placeholder="选择账户">
            <ElOption
              v-for="account in financeStore.accounts"
              :key="account.id"
              :label="account.name"
              :value="account.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="分类">
          <ElSelect v-model="transactionForm.categoryId" placeholder="选择分类">
            <ElOption
              v-for="category in availableCategories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="发生时间">
          <ElDatePicker
            v-model="transactionForm.occurredAt"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            class="full-control"
          />
        </ElFormItem>
        <ElFormItem label="备注">
          <ElInput v-model.trim="transactionForm.note" placeholder="可选" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="transactionDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitTransaction">保存流水</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="categoryDialogVisible" title="分类管理" width="560px">
      <ElForm :model="categoryForm" inline class="category-form">
        <ElFormItem>
          <ElInput v-model.trim="categoryForm.name" placeholder="新分类名称" />
        </ElFormItem>
        <ElFormItem>
          <ElSelect v-model="categoryForm.type">
            <ElOption label="支出" value="EXPENSE" />
            <ElOption label="收入" value="INCOME" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem>
          <ElColorPicker v-model="categoryForm.color" />
        </ElFormItem>
        <ElButton type="primary" @click="submitCategory">添加</ElButton>
      </ElForm>

      <div class="category-list">
        <ElTag
          v-for="category in financeStore.categories"
          :key="category.id"
          closable
          :disable-transitions="true"
          :color="softColor(category.color)"
          @close="handleDeleteCategory(category)"
        >
          {{ category.name }} · {{ category.type === 'INCOME' ? '收入' : '支出' }}
        </ElTag>
      </div>
    </ElDialog>
  </main>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Collection, Delete, Edit, FolderAdd, Plus, SwitchButton } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import CommonCard from '@/components/CommonCard.vue';
import { useFinanceStore } from '@/store/finance';
import { useUserStore } from '@/store/user';

const router = useRouter();
const userStore = useUserStore();
const financeStore = useFinanceStore();

const accountDialogVisible = ref(false);
const transactionDialogVisible = ref(false);
const categoryDialogVisible = ref(false);

const accountTypes = [
  { label: '现金', value: 'CASH' },
  { label: '银行卡', value: 'BANK' },
  { label: '信用卡', value: 'CREDIT' },
  { label: '投资账户', value: 'INVESTMENT' },
  { label: '其他', value: 'OTHER' },
];

const transactionTypes = [
  { label: '收入', value: 'INCOME' },
  { label: '支出', value: 'EXPENSE' },
];

const accountForm = reactive({
  id: null,
  name: '',
  type: 'CASH',
  balance: 0,
  currency: 'CNY',
  color: '#5F8575',
});

const transactionForm = reactive({
  type: 'EXPENSE',
  amount: 0,
  accountId: null,
  categoryId: null,
  occurredAt: '',
  note: '',
});

const categoryForm = reactive({
  name: '',
  type: 'EXPENSE',
  color: '#5F8575',
});

const displayName = computed(() => userStore.userInfo?.nickname || userStore.userInfo?.username || 'FinVibe 用户');
const avatarText = computed(() => displayName.value.slice(0, 1).toUpperCase());
const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 12) return '早上好';
  if (hour < 18) return '下午好';
  return '晚上好';
});

const availableCategories = computed(() => {
  return financeStore.categories.filter((item) => item.type === transactionForm.type);
});

const pieSegments = computed(() => {
  const total = financeStore.analytics.categoryExpenses.reduce((sum, item) => sum + Number(item.value), 0);
  return financeStore.analytics.categoryExpenses.map((item) => ({
    ...item,
    percent: total ? Number(((Number(item.value) / total) * 100).toFixed(1)) : 0,
  }));
});

const donutBackground = computed(() => {
  let start = 0;
  const segments = pieSegments.value.map((item) => {
    const end = start + item.percent;
    const part = `${item.color} ${start}% ${end}%`;
    start = end;
    return part;
  });

  return `conic-gradient(${segments.join(', ')})`;
});

const trendPoints = computed(() => {
  const source = financeStore.analytics.netWorthTrend;
  if (!source.length) return [];

  const values = source.map((item) => Number(item.value));
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = max - min || 1;

  return source.map((item, index) => ({
    month: item.month,
    x: 24 + index * (472 / Math.max(source.length - 1, 1)),
    y: 24 + ((max - Number(item.value)) / range) * 116,
  }));
});

const trendLinePoints = computed(() => trendPoints.value.map((item) => `${item.x},${item.y}`).join(' '));
const trendFillPoints = computed(() => {
  if (!trendPoints.value.length) return '';
  const first = trendPoints.value[0];
  const last = trendPoints.value[trendPoints.value.length - 1];
  return `${first.x},150 ${trendLinePoints.value} ${last.x},150`;
});

watch(
  () => transactionForm.type,
  () => {
    transactionForm.categoryId = availableCategories.value[0]?.id || null;
  }
);

const money = (value) => `¥ ${Number(value || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (value) => {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const accountTypeLabel = (type) => accountTypes.find((item) => item.value === type)?.label || '其他';

const softColor = (color) => `${color}22`;

const openAccountDialog = (account = null) => {
  Object.assign(accountForm, {
    id: account?.id || null,
    name: account?.name || '',
    type: account?.type || 'CASH',
    balance: Number(account?.balance || 0),
    currency: account?.currency || 'CNY',
    color: account?.color || '#5F8575',
  });
  accountDialogVisible.value = true;
};

const openTransactionDialog = () => {
  Object.assign(transactionForm, {
    type: 'EXPENSE',
    amount: 0,
    accountId: financeStore.accounts[0]?.id || null,
    categoryId: financeStore.expenseCategories[0]?.id || null,
    occurredAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    note: '',
  });
  transactionDialogVisible.value = true;
};

const submitAccount = async () => {
  if (!accountForm.name) {
    ElMessage.warning('请输入账户名称');
    return;
  }

  await financeStore.saveAccount({ ...accountForm });
  accountDialogVisible.value = false;
  ElMessage.success('账户已保存');
};

const handleDeleteAccount = async (account) => {
  await ElMessageBox.confirm(`确认删除账户「${account.name}」吗？`, '删除账户', { type: 'warning' });
  await financeStore.removeAccount(account.id);
  ElMessage.success('账户已删除');
};

const submitTransaction = async () => {
  if (!transactionForm.accountId || !transactionForm.categoryId || Number(transactionForm.amount) <= 0) {
    ElMessage.warning('请完整填写记账信息');
    return;
  }

  await financeStore.saveTransaction({ ...transactionForm });
  transactionDialogVisible.value = false;
  ElMessage.success('记账成功，账户余额已更新');
};

const handleDeleteTransaction = async (bill) => {
  await ElMessageBox.confirm('删除后将自动反向调整账户余额，确认继续吗？', '删除流水', { type: 'warning' });
  await financeStore.removeTransaction(bill.id);
  ElMessage.success('流水已删除');
};

const submitCategory = async () => {
  if (!categoryForm.name) {
    ElMessage.warning('请输入分类名称');
    return;
  }

  await financeStore.saveCategory({ ...categoryForm });
  categoryForm.name = '';
  ElMessage.success('分类已添加');
};

const handleDeleteCategory = async (category) => {
  await financeStore.removeCategory(category.id);
  ElMessage.success('分类已删除');
};

const refreshByFilters = () => {
  financeStore.setFilters({
    month: financeStore.filters.month,
    type: financeStore.filters.type,
  });
};

const handleLogout = () => {
  userStore.logout();
  router.replace('/login');
};

onMounted(() => {
  financeStore.bootstrap();
});
</script>

<style scoped lang="scss">
.dashboard-page {
  min-height: 100vh;
  padding: 32px 0 48px;
  background: #f8f9fa;
}

.dashboard-shell {
  display: grid;
  gap: 28px;
}

.topbar,
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.profile-block {
  display: flex;
  align-items: center;
  gap: 14px;
}

.topbar-actions,
.filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.eyebrow {
  margin: 0 0 6px;
  color: var(--finvibe-primary);
  font-size: 13px;
  font-weight: 800;
}

h1,
h2 {
  margin: 0;
  color: #1f2d2a;
  line-height: 1.2;
}

h1 {
  font-size: 30px;
}

h2 {
  font-size: 22px;
}

.summary-grid,
.analysis-grid,
.account-grid {
  display: grid;
  gap: 18px;
}

.summary-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.analysis-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.account-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.metric-value,
.account-balance {
  color: #1f2d2a;
  font-size: 30px;
  font-weight: 850;
  line-height: 1.1;
}

.metric-note,
.account-card p,
.rank-row p {
  margin: 10px 0 0;
  color: #73807b;
}

.positive {
  color: #4f8a68;
}

.danger {
  color: #c96f63;
}

.section-block {
  display: grid;
  gap: 18px;
}

.account-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.account-balance {
  margin-top: 18px;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.cashflow-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.cashflow-grid div {
  padding: 14px;
  border-radius: 14px;
  background: #f8faf9;
}

.cashflow-grid span {
  display: block;
  margin-bottom: 8px;
  color: #73807b;
  font-size: 13px;
}

.cashflow-grid strong {
  font-size: 18px;
}

.pie-panel {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr);
  gap: 20px;
  align-items: center;
}

.donut {
  width: 130px;
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: inset 0 0 0 28px #fff;
}

.legend-list,
.rank-list {
  display: grid;
  gap: 10px;
}

.legend-row,
.rank-row {
  display: grid;
  align-items: center;
  gap: 10px;
}

.legend-row {
  grid-template-columns: 10px minmax(0, 1fr) auto;
}

.legend-row span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend-row p,
.rank-row p {
  margin: 0;
}

.line-chart {
  width: 100%;
  height: 180px;
}

.line-fill {
  fill: rgb(95 133 117 / 10%);
  stroke: none;
}

.line-stroke {
  fill: none;
  stroke: #5f8575;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 4;
}

.line-chart circle {
  fill: #5f8575;
}

.line-chart text {
  fill: #73807b;
  font-size: 12px;
  text-anchor: middle;
}

.rank-row {
  grid-template-columns: 28px minmax(0, 1fr) auto;
  padding: 10px 0;
  border-bottom: 1px solid rgb(95 133 117 / 9%);
}

.rank-row span {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border-radius: 10px;
  color: #fff;
  background: #c96f63;
  font-weight: 800;
}

.bill-table {
  overflow: hidden;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgb(47 70 61 / 6%);
}

.pagination {
  justify-content: flex-end;
}

.full-control {
  width: 100%;
}

.category-form {
  margin-bottom: 18px;
}

.category-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

@media (max-width: 980px) {
  .summary-grid,
  .analysis-grid,
  .account-grid {
    grid-template-columns: 1fr;
  }

  .topbar,
  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 640px) {
  .pie-panel,
  .cashflow-grid {
    grid-template-columns: 1fr;
  }

  .topbar-actions,
  .filters {
    width: 100%;
  }
}
</style>
