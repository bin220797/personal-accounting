// getNotes 云函数 - 用于获取笔记
// 确保数据库查询代码没有被注释掉

export default async function (ctx) {
  try {
    const { openid } = ctx.query;
    if (!openid) {
      return ctx.status(400).json({ code: 400, msg: '缺少openid参数' });
    }

    // 使用Laf内置的数据库API
    const db = ctx.database;
    
    // 查询笔记
    // 确保数据库查询代码没有被注释掉
    const result = await db.collection('notes')
      .where({ openid: openid })
      .orderBy('createTime', 'desc')
      .get();
    
    return ctx.status(200).json({ code: 0, data: result.data });
  } catch (err) {
    console.error('getNotes云函数执行失败:', err);
    return ctx.status(500).json({ code: 500, msg: `内部服务器错误: ${err.message}` });
  }
}