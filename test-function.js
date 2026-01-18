// 简单的测试函数，用于定位Laf云平台的问题
// 这个函数不依赖数据库，只返回固定内容，用于测试云函数是否能正常运行

export default async function (ctx) {
  try {
    // 测试环境变量
    const appId = process.env.WECHAT_APPID;
    const appSecret = process.env.WECHAT_APPSECRET;
    
    // 返回简单的测试结果
    return ctx.status(200).json({
      code: 0,
      msg: '测试成功',
      data: {
        appId: appId ? '已配置' : '未配置',
        appSecret: appSecret ? '已配置' : '未配置',
        timestamp: Date.now(),
        message: '云函数运行正常'
      }
    });
  } catch (err) {
    console.error('测试函数执行失败:', err);
    return ctx.status(500).json({
      code: 500,
      msg: `内部服务器错误: ${err.message}`,
      stack: err.stack
    });
  }
}