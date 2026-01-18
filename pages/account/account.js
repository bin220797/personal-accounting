// pages/account/account.js
const app = getApp();

Page({
  data: {
    currentMonth: '2026-01',
    balance: 0,
    income: 0,
    expense: 0,
    records: [],
    filteredRecords: [],
    selectedCategory: '',
    categories: [],
    categoryStats: {
      income: 0,
      expense: 0,
      balance: 0
    }
  },
  
  onLoad() {
    // 获取当前月份
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    this.setData({
      currentMonth: `${year}-${month}`
    });
    this.loadAccountData();
  },
  
  onShow() {
    // 每次显示页面时重新加载数据
    this.loadAccountData();
  },
  
  // 加载账单数据
  loadAccountData() {
    // 获取用户ID
    const userId = app.getUserId();
    
    // 显示加载中提示
    wx.showLoading({
      title: '加载中...',
    });
    
    // 先从云端获取最新数据
    wx.request({
      url: 'https://ybt0xffyoe.sealoshzh.site/getRecords',
      method: 'POST',
      data: { openid: userId },
      success: res => {
        console.log('从云端获取数据成功:', res);
        if (res.data.code === 0 && res.data.data) {
          // 云端数据获取成功，更新本地存储
          const cloudRecords = res.data.data;
          wx.setStorageSync(`records_${userId}`, cloudRecords);
          console.log('云端数据已更新到本地存储');
        }
      },
      fail: err => {
        console.error('从云端获取数据失败:', err);
        // 云端获取失败，继续使用本地数据
      },
      complete: () => {
        // 从本地存储获取当前用户的记录
        const userRecords = wx.getStorageSync(`records_${userId}`) || [];
        const { currentMonth } = this.data;
        
        // 筛选当月数据
        const monthRecords = userRecords.filter(record => {
          return record.date.startsWith(currentMonth);
        });
        
        // 按日期倒序排序
        monthRecords.sort((a, b) => {
          return new Date(b.date) - new Date(a.date);
        });
        
        // 计算收支和结余
        let income = 0;
        let expense = 0;
        
        monthRecords.forEach(record => {
          if (record.type === 'income') {
            income += parseFloat(record.amount);
          } else {
            expense += parseFloat(record.amount);
          }
        });
        
        const balance = income - expense;
        
        // 提取所有类别
        const categories = this.extractCategories(monthRecords);
        
        this.setData({
          income: Math.round(income),
          expense: Math.round(expense),
          balance: Math.round(balance),
          records: monthRecords,
          categories: categories,
          selectedCategory: ''
        });
        
        // 初始筛选（显示全部）
        this.filterRecords('');
        
        // 隐藏加载中提示
        wx.hideLoading();
      }
    });
  },
  
  // 提取所有唯一类别
  extractCategories(records) {
    const categorySet = new Set();
    records.forEach(record => {
      categorySet.add(record.category);
    });
    return Array.from(categorySet);
  },
  
  // 类别筛选
  selectCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.filterRecords(category);
  },
  
  // 筛选记录并计算分类汇总
  filterRecords(category) {
    const { records } = this.data;
    let filteredRecords;
    
    if (category === '') {
      // 显示全部
      filteredRecords = records;
    } else {
      // 按类别筛选
      filteredRecords = records.filter(record => {
        return record.category === category;
      });
    }
    
    // 计算分类汇总
    let categoryIncome = 0;
    let categoryExpense = 0;
    
    filteredRecords.forEach(record => {
      if (record.type === 'income') {
        categoryIncome += parseFloat(record.amount);
      } else {
        categoryExpense += parseFloat(record.amount);
      }
    });
    
    const categoryBalance = categoryIncome - categoryExpense;
    
    // 计算支出类别占比
    const expenseCategoryStats = this.calculateExpenseCategoryStats(records);
    
    this.setData({
      selectedCategory: category,
      filteredRecords: filteredRecords,
      categoryStats: {
        income: Math.round(categoryIncome),
        expense: Math.round(categoryExpense),
        balance: Math.round(categoryBalance)
      },
      expenseCategoryStats: expenseCategoryStats
    });
  },
  
  // 计算支出类别占比
  calculateExpenseCategoryStats(records) {
    // 只计算支出记录
    const expenseRecords = records.filter(record => record.type === 'expense');
    if (expenseRecords.length === 0) {
      return [];
    }
    
    // 计算总支出
    const totalExpense = expenseRecords.reduce((sum, record) => sum + parseFloat(record.amount), 0);
    
    // 按类别分组计算
    const categoryMap = {};
    expenseRecords.forEach(record => {
      if (!categoryMap[record.category]) {
        categoryMap[record.category] = 0;
      }
      categoryMap[record.category] += parseFloat(record.amount);
    });
    
    // 转换为数组并计算占比
    const stats = Object.keys(categoryMap).map(category => {
      const amount = categoryMap[category];
      const percentage = Math.round((amount / totalExpense) * 100);
      return {
        category: category,
        amount: Math.round(amount),
        percentage: percentage
      };
    });
    
    // 按金额降序排序
    return stats.sort((a, b) => b.amount - a.amount);
  },
  
  // 显示月份选择器
  showMonthPicker() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    wx.showDatePicker({
      startYear: currentYear - 5,
      endYear: currentYear + 5,
      currentYear: parseInt(this.data.currentMonth.split('-')[0]),
      currentMonth: parseInt(this.data.currentMonth.split('-')[1]) - 1,
      fields: 'month',
      success: (res) => {
        const date = new Date(res.dateString);
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        this.setData({
          currentMonth: `${year}-${month}`
        });
        // 重新加载数据
        this.loadAccountData();
      }
    });
  },
  
  // 加载更多数据（用于下拉加载）
  loadMore() {
    // 目前数据量不大，不需要分页加载
    console.log('加载更多数据');
  }
})