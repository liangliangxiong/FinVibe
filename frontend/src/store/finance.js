import { defineStore } from 'pinia';
import {
  createAccountApi,
  deleteAccountApi,
  getAccountsApi,
  updateAccountApi,
} from '@/api/accounts';
import { createCategoryApi, deleteCategoryApi, getCategoriesApi } from '@/api/categories';
import {
  createTransactionApi,
  deleteTransactionApi,
  getTransactionsApi,
} from '@/api/transactions';
import { getDashboardAnalyticsApi } from '@/api/analytics';

const currentMonth = () => new Date().toISOString().slice(0, 7);

export const useFinanceStore = defineStore('finance', {
  state: () => ({
    loading: false,
    accounts: [],
    summary: {
      totalAssets: 0,
      totalLiabilities: 0,
      netAssets: 0,
    },
    categories: [],
    transactions: [],
    pagination: {
      page: 1,
      pageSize: 8,
      total: 0,
    },
    filters: {
      month: currentMonth(),
      type: '',
    },
    analytics: {
      cashflow: {
        income: 0,
        expense: 0,
        balance: 0,
        budgetUsedPercent: 0,
      },
      categoryExpenses: [],
      netWorthTrend: [],
      topExpenses: [],
    },
  }),
  getters: {
    incomeCategories: (state) => state.categories.filter((item) => item.type === 'INCOME'),
    expenseCategories: (state) => state.categories.filter((item) => item.type === 'EXPENSE'),
  },
  actions: {
    async loadAccounts() {
      const data = await getAccountsApi();
      this.accounts = data.list || [];
      this.summary = data.summary || this.summary;
    },
    async loadCategories() {
      this.categories = await getCategoriesApi();
    },
    async loadTransactions(params = {}) {
      const query = {
        month: this.filters.month,
        type: this.filters.type || undefined,
        page: this.pagination.page,
        pageSize: this.pagination.pageSize,
        ...params,
      };
      const data = await getTransactionsApi(query);
      this.transactions = data.list || [];
      this.pagination = data.pagination || this.pagination;
    },
    async loadAnalytics() {
      const data = await getDashboardAnalyticsApi({ month: this.filters.month });
      this.analytics = {
        cashflow: data.cashflow,
        categoryExpenses: data.categoryExpenses,
        netWorthTrend: data.netWorthTrend,
        topExpenses: data.topExpenses,
      };
      this.summary = data.summary || this.summary;
      this.accounts = data.accounts || this.accounts;
    },
    async bootstrap() {
      this.loading = true;

      try {
        await Promise.all([this.loadCategories(), this.loadAccounts(), this.loadAnalytics()]);
        await this.loadTransactions({ page: 1 });
      } finally {
        this.loading = false;
      }
    },
    async saveAccount(payload) {
      if (payload.id) {
        await updateAccountApi(payload.id, payload);
      } else {
        await createAccountApi(payload);
      }

      await Promise.all([this.loadAccounts(), this.loadAnalytics()]);
    },
    async removeAccount(id) {
      await deleteAccountApi(id);
      await Promise.all([this.loadAccounts(), this.loadAnalytics()]);
    },
    async saveCategory(payload) {
      await createCategoryApi(payload);
      await this.loadCategories();
    },
    async removeCategory(id) {
      await deleteCategoryApi(id);
      await this.loadCategories();
    },
    async saveTransaction(payload) {
      await createTransactionApi(payload);
      await Promise.all([
        this.loadAccounts(),
        this.loadAnalytics(),
        this.loadTransactions({ page: 1 }),
      ]);
    },
    async removeTransaction(id) {
      await deleteTransactionApi(id);
      await Promise.all([this.loadAccounts(), this.loadAnalytics(), this.loadTransactions()]);
    },
    async setFilters(filters) {
      this.filters = {
        ...this.filters,
        ...filters,
      };
      this.pagination.page = 1;
      await Promise.all([this.loadAnalytics(), this.loadTransactions({ page: 1 })]);
    },
    async setPage(page) {
      this.pagination.page = page;
      await this.loadTransactions();
    },
  },
});
