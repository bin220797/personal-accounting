// getRecords 云函数 - 用于获取记账记录
// 这是Laf云函数格式，直接复制到Laf云平台的getRecords函数中

import cloud from '@lafjs/cloud';

export default async function (ctx) {
  try {
    // 同时支持从query和body获取openid
    const openid = ctx.query.openid || ctx.body.openid;
    const date = ctx.query.date || ctx.body.date;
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