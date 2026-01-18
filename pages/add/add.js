// pages/add/add.js
const app = getApp();

Page({
  data: {
    type: 'expense', // 默认为支出
    amount: '0',
    selectedCategory: '',
    currentDate: '',
    remark: '',
    showAmountModal: false
  },
  
  onLoad() {
    // 设置当前日期
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    this.setData({
      currentDate: `${year}-${month}-${day}`
    });
  },
  
  // 切换收支类型
  switchType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      type: type,
      selectedCategory: '' // 切换类型时重置类别
    });
  },
  
  // 显示金额输入
  showAmountInput() {
    // 使用输入框让用户输入金额
    wx.showModal({
      title: '输入金额',
      content: '',
      editable: true,
      placeholderText: '请输入金额',
      success: (res) => {
        if (res.confirm && res.content) {
          // 确保输入的是数字
          const num = parseFloat(res.content);
          if (!isNaN(num) && num > 0) {
            this.setData({
              amount: num.toFixed(0)
            });
          } else {
            wx.showToast({
              title: '请输入有效金额',
              icon: 'none'
            });
          }
        }
      }
    });
  },
  
  // 选择类别
  selectCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({
      selectedCategory: category
    });
  },
  
  // 显示日期选择器
  showDatePicker() {
    wx.showDatePicker({
      success: (res) => {
        this.setData({
          currentDate: res.dateString
        });
      }
    });
  },
  
  // 输入备注
  inputRemark(e) {
    this.setData({
      remark: e.detail.value
    });
  },
  
  // 保存记账记录
  saveRecord() {
    // 验证输入
    if (this.data.amount === '0') {
      wx.showToast({
        title: '请输入金额',
        icon: 'none'
      });
      return;
    }
    
    if (!this.data.selectedCategory) {
      wx.showToast({
        title: '请选择类别',
        icon: 'none'
      });
      return;
    }
    
    // 创建记账记录
    const record = {
      id: Date.now().toString(),
      type: this.data.type,
      amount: this.data.amount,
      category: this.data.selectedCategory,
      date: this.data.currentDate,
      remark: this.data.remark,
      createTime: new Date().getTime()
    };
    
    // 获取用户ID（openid）
    const userId = app.getUserId();
    
    // 保存到本地存储（用于快速访问）
    const userRecords = wx.getStorageSync(`records_${userId}`) || [];
    userRecords.push(record);
    wx.setStorageSync(`records_${userId}`, userRecords);
    
    // 保存到云端（使用wx.request调用Laf云函数）
    wx.request({
      url: 'https://ybt0xffyoe.sealoshzh.site/saveRecord',
      method: 'POST',
      data: {
        record: {
          ...record,
          openid: userId
        }
      },
      success: res => {
        console.log('保存到云端成功:', res);
      },
      fail: err => {
        console.error('保存到云端失败:', err);
        // 云端保存失败不影响本地保存，只记录日志
      }
    });
    
    // 显示成功提示
    wx.showToast({
      title: '保存成功',
      icon: 'success',
      duration: 1000,
      success: () => {
        // 返回上一页
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          });
        }, 1000);
      }
    });
  }
})