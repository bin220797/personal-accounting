// app.js
App({
  onLaunch() {
    // 检查登录状态
    this.checkLoginStatus();
  },
  
  // 检查登录状态
  checkLoginStatus() {
    // 从本地存储恢复用户信息和登录状态
    const savedUserInfo = wx.getStorageSync('userInfo');
    const savedIsLogin = wx.getStorageSync('isLogin');
    const savedOpenid = wx.getStorageSync('openid');
    
    // 恢复用户信息（如果存在）
    if (savedUserInfo) {
      this.globalData.userInfo = savedUserInfo;
    }
    
    // 恢复登录状态（如果存在）
    if (savedIsLogin) {
      this.globalData.isLogin = true;
    }
    
    // 恢复openid（只要存在就恢复）
    if (savedOpenid) {
      this.globalData.openid = savedOpenid;
    }
  },
  
  // 微信登录获取openid
  wxLogin(code) {
    return new Promise((resolve, reject) => {
      // 首先尝试从云端获取真实openid，无论是否已有本地存储
      wx.request({
        url: 'https://ybt0xffyoe.sealoshzh.site/wxLogin',
        method: 'POST',
        data: { code: code },
        success: res => {
          if (res.data.code === 0 && res.data.data && res.data.data.openid) {
            // 云函数调用成功，返回openid
            const { openid } = res.data.data;
            this.globalData.openid = openid;
            // 保存真实openid到本地存储，覆盖之前的设备ID
            wx.setStorageSync('openid', openid);
            console.log('获取到真实openid:', openid);
            resolve(openid);
          } else {
            // 云函数返回错误，使用已有openid或生成设备openid
            console.error('云函数返回错误:', res);
            let existingOpenid = wx.getStorageSync('openid');
            // 如果已有openid，直接使用（包括设备ID）
            if (existingOpenid) {
              this.globalData.openid = existingOpenid;
              resolve(existingOpenid);
            } else {
              // 生成新的设备openid
              const deviceOpenid = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
              wx.setStorageSync('deviceOpenid', deviceOpenid);
              wx.setStorageSync('openid', deviceOpenid);
              this.globalData.openid = deviceOpenid;
              resolve(deviceOpenid);
            }
          }
        },
        fail: err => {
          // 网络连接失败，使用已有openid或生成设备openid
          console.error('调用云函数失败:', err);
          let existingOpenid = wx.getStorageSync('openid');
          // 如果已有openid，直接使用（包括设备ID）
          if (existingOpenid) {
            this.globalData.openid = existingOpenid;
            resolve(existingOpenid);
          } else {
            // 生成新的设备openid
            const deviceOpenid = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            wx.setStorageSync('deviceOpenid', deviceOpenid);
            wx.setStorageSync('openid', deviceOpenid);
            this.globalData.openid = deviceOpenid;
            resolve(deviceOpenid);
          }
        }
      });
    });
  },
  
  // 登出
  logout() {
    // 清除全局状态
    this.globalData.userInfo = null;
    this.globalData.isLogin = false;
    this.globalData.openid = null;
    // 清除本地存储的用户信息、登录状态和openid
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('isLogin');
    wx.removeStorageSync('openid');
    // 显示登出成功提示
    wx.showToast({
      title: '登出成功',
      icon: 'success'
    });
  },
  
  // 获取用户ID（使用openid作为唯一标识）
  getUserId() {
    // 首先尝试从globalData获取
    if (this.globalData.openid) {
      return this.globalData.openid;
    }
    
    // 然后尝试从本地存储获取
    let openid = wx.getStorageSync('openid');
    if (openid) {
      return openid;
    }
    
    // 尝试获取设备openid
    let deviceOpenid = wx.getStorageSync('deviceOpenid');
    if (deviceOpenid) {
      return deviceOpenid;
    }
    
    // 最后尝试获取设备ID作为备用
    let deviceId = wx.getStorageSync('deviceId');
    if (!deviceId) {
      // 生成一个唯一的设备ID
      deviceId = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      // 保存到本地存储
      wx.setStorageSync('deviceId', deviceId);
    }
    
    return deviceId;
  },
  
  globalData: {
    userInfo: null,
    isLogin: false,
    openid: null
  }
})