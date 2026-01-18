// getRecords 云函数 - 用于获取记账记录
// 使用正确的Laf云平台语法

import cloud from '@lafjs/cloud';

export default async function (ctx: FunctionContext) {
  try {
    const { openid, date } = ctx.query;
    if (!openid) {
      return { code: 400, msg: '缺少openid参数' };
    }

    // 使用Laf内置的数据库API
    const db = cloud.database();
    
    // 查询条件
    const query = {
      openid: openid
    };
    
    // 如果提供了日期参数，添加日期查询条件
    if (date) {
      query.date = date;
    }
    
    // 查询记录
    const result = await db.collection('records')
      .where(query)
      .orderBy('date', 'desc')
      .get();
    
    return { code: 0, data: result.data };
  } catch (err) {
    console.error('getRecords云函数执行失败:', err);
    return { code: 500, msg: `内部服务器错误: ${err.message}` };
  }
}