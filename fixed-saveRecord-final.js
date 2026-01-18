// saveRecord 云函数 - 用于保存记账记录
// 确保数据库查询代码没有被注释掉

export default async function (ctx) {
  try {
    const { record } = ctx.body;
    if (!record) {
      return ctx.status(400).json({ code: 400, msg: '缺少record参数' });
    }

    // 使用Laf内置的数据库API
    const db = ctx.database;
    
    // 保存记录到数据库
    // 确保数据库查询代码没有被注释掉
    const result = await db.collection('records').add(record);
    
    return ctx.status(200).json({ code: 0, data: result });
  } catch (err) {
    console.error('saveRecord云函数执行失败:', err);
    return ctx.status(500).json({ code: 500, msg: `内部服务器错误: ${err.message}` });
  }
}