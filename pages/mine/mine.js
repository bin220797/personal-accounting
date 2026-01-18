// pages/mine/mine.js
const app = getApp();

Page({
  data: {
    userInfo: null,
    currentDate: '',
    currentYear: new Date().getFullYear(),
    yearlyStats: {
      balance: 0,
      income: 0,
      expense: 0
    },
    months: []
  },
  
  onLoad() {
    // 设置当前日期
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    this.setData({
      currentDate: `${year}-${month}-${day}`,
      userInfo: app.globalData.userInfo
    });
    
    // 初始化月份数据
    this.initMonths();
    
    // 加载年度统计数据
    this.loadYearlyStats();
  },
  
  onShow() {
    // 每次显示页面时更新用户信息和统计数据
    this.setData({
      userInfo: app.globalData.userInfo
    });
    this.loadYearlyStats();
  },
  
  // 获取用户信息（登录）
  getUserInfo() {
    const that = this;
    
    wx.showLoading({
      title: '登录中...',
    });
    
    // 1. 获取微信登录code
    wx.login({
      success: loginRes => {
        if (loginRes.code) {
          // 2. 调用Laf云函数获取openid
          app.wxLogin(loginRes.code).then(openid => {
            // 3. 获取用户信息
            wx.getUserInfo({
              withCredentials: false,
              success: (userRes) => {
                wx.hideLoading();
                that.updateUserInfo(userRes.userInfo, openid);
              },
              fail: (userErr) => {
                wx.hideLoading();
                console.log('获取用户信息失败:', userErr);
                // 使用默认用户信息
                const defaultUserInfo = {
                  nickName: '微信用户',
                  avatarUrl: '',
                  gender: 0
                };
                that.updateUserInfo(defaultUserInfo, openid);
              }
            });
          }).catch(err => {
            wx.hideLoading();
            console.log('调用wxLogin云函数失败:', err);
            wx.showToast({
              title: '登录失败',
              icon: 'none'
            });
          });
        } else {
          wx.hideLoading();
          console.log('获取登录code失败:', loginRes);
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.log('wx.login失败:', err);
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    });
  },
  
  // 更新用户信息
  updateUserInfo(userInfo, openid) {
    this.setData({
      userInfo: userInfo
    });
    // 保存到全局
    app.globalData.userInfo = userInfo;
    app.globalData.isLogin = true;
    app.globalData.openid = openid;
    // 保存到本地存储
    wx.setStorageSync('userInfo', userInfo);
    wx.setStorageSync('isLogin', true);
    wx.setStorageSync('openid', openid);
    
    // 显示登录成功提示
    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 2000
    });
    
    // 根据openid的来源显示不同的提示
    setTimeout(() => {
      let content;
      if (openid.startsWith('device_')) {
        // 设备openid，云函数不可用
        content = `您已成功登录，欢迎您，${userInfo.nickName}！\n\n当前Laf云函数服务暂时不可用，您的记账数据和笔记将保存在本地设备上。\n\n当云服务恢复正常后，您的数据将自动同步到云端，实现跨设备访问。\n\n当前登录账号：${openid.substr(0, 8)}...${openid.substr(-8)}`;
      } else {
        // 真实openid，云函数可用
        content = `您已成功登录，欢迎您，${userInfo.nickName}！\n\n您的记账数据和笔记已与当前微信账号绑定，不同设备登录同一微信账号可访问相同数据。\n\n当前登录账号：${openid.substr(0, 8)}...${openid.substr(-8)}`;
      }
      wx.showModal({
        title: '登录成功',
        content: content,
        showCancel: false,
        confirmText: '知道了'
      });
    }, 1000);
    
    // 更新统计数据
    this.loadYearlyStats();
  },
  
  // 登出
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要登出吗？登出后将清除当前微信账号的数据关联。',
      success: (res) => {
        if (res.confirm) {
          // 调用全局登出方法
          app.logout();
          // 更新页面数据
          this.setData({
            userInfo: null
          });
          // 清除本地存储的所有登录相关数据
          wx.removeStorageSync('userInfo');
          wx.removeStorageSync('isLogin');
          wx.removeStorageSync('openid');
          // 重新加载统计数据
          this.loadYearlyStats();
          // 显示登出成功提示
          wx.showToast({
            title: '登出成功',
            icon: 'success',
            duration: 2000
          });
        }
      }
    });
  },
  
  // 初始化月份数据
  initMonths() {
    const months = [];
    for (let i = 1; i <= 12; i++) {
      months.push({
        month: i.toString().padStart(2, '0'),
        income: 0,
        expense: 0,
        balance: 0
      });
    }
    this.setData({
      months: months
    });
  },
  
  // 显示年份选择器
  showYearPicker() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const years = [];
    for (let i = currentYear - 5; i <= currentYear + 5; i++) {
      years.push(i.toString());
    }
    
    wx.showActionSheet({
      itemList: years,
      success: (res) => {
        this.setData({
          currentYear: parseInt(years[res.tapIndex])
        });
        // 重新加载年度统计数据
        this.loadYearlyStats();
      }
    });
  },
  
  // 加载年度统计数据
  loadYearlyStats() {
    // 获取用户ID
    const userId = app.getUserId();
    
    // 从本地存储获取当前用户的记录
    const userRecords = wx.getStorageSync(`records_${userId}`) || [];
    const { currentYear } = this.data;
    
    // 筛选当年数据
    const yearRecords = userRecords.filter(record => {
      return record.date.startsWith(currentYear.toString());
    });
    
    // 计算年度收支和结余
    let yearlyIncome = 0;
    let yearlyExpense = 0;
    
    // 初始化月度数据
    const months = [];
    for (let i = 1; i <= 12; i++) {
      months.push({
        month: i.toString().padStart(2, '0'),
        income: 0,
        expense: 0,
        balance: 0
      });
    }
    
    // 计算月度收支和结余
    yearRecords.forEach(record => {
      const month = record.date.substring(5, 7);
      const amount = parseFloat(record.amount);
      
      if (record.type === 'income') {
        yearlyIncome += amount;
        months[parseInt(month) - 1].income += amount;
      } else {
        yearlyExpense += amount;
        months[parseInt(month) - 1].expense += amount;
      }
    });
    
    // 计算月度结余和年度结余
    const yearlyBalance = yearlyIncome - yearlyExpense;
    months.forEach(month => {
      month.balance = month.income - month.expense;
      // 保留两位小数并转换为整数显示
      month.income = Math.round(month.income);
      month.expense = Math.round(month.expense);
      month.balance = Math.round(month.balance);
    });
    
    // 更新数据
    this.setData({
      yearlyStats: {
        balance: Math.round(yearlyBalance),
        income: Math.round(yearlyIncome),
        expense: Math.round(yearlyExpense)
      },
      months: months
    });
  }
})