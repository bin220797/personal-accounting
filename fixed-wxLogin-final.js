// wxLogin 云函数 - 用于获取微信openid
// 修复了URL变量赋值的语法错误和添加了更详细的错误信息

export default async function (ctx) {
  try {
    const { code } = ctx.body;
    if (!code) {
      return ctx.status(400).json({ code: 400, msg: '缺少code参数' });
    }

    // 从环境变量中获取AppID和AppSecret
    const appId = process.env.WECHAT_APPID;
    const appSecret = process.env.WECHAT_APPSECRET;

    if (!appId || !appSecret) {
      return ctx.status(500).json({ code: 500, msg: '环境变量未配置' });
    }

    // 调用微信官方的jscode2session接口
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${appSecret}&js_code=${code}&grant_type=authorization_code`;
    
    // 使用fetch调用微信接口
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.errcode) {
      return ctx.status(400).json({ code: data.errcode, msg: data.errmsg });
    }
    
    // 返回openid
    return ctx.status(200).json({ code: 0, data: { openid: data.openid } });
  } catch (err) {
    console.error('wxLogin云函数执行失败:', err);
    return ctx.status(500).json({ code: 500, msg: `内部服务器错误: ${err.message}` });
  }
}