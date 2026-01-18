// getRecords 云函数 - 用于获取记账记录
// 修复了数据库API调用的语法错误

export default async function (ctx) {
  try {
    const { openid, date } = ctx.query;
    if (!openid) {
      return ctx.status(400).json({ code: 400, msg: '缺少openid参数' });
    }

    // 使用Laf内置的数据库API
    const db = ctx.database;
    
    // 查询条件
    const query = {
      openid: openid
    };
    
    // 如果提供了日期参数，添加日期查询条件
    if (date) {
      query.date = date;
    }
    
    // 查询记录
    // 使用正确的Laf数据库API语法
    const result = await db.collection('records')
      .where(query)
      .orderBy('date', 'desc')
      .get();
    
    return ctx.status(200).json({ code: 0, data: result.data });
  } catch (err) {
    console.error('getRecords云函数执行失败:', err);
    return ctx.status(500).json({ code: 500, msg: '内部服务器错误' });
  }
}