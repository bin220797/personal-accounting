// getNotes 云函数 - 用于获取笔记
// 使用正确的Laf云平台语法

import cloud from '@lafjs/cloud';

export default async function (ctx: FunctionContext) {
  try {
    const { openid } = ctx.query;
    if (!openid) {
      return { code: 400, msg: '缺少openid参数' };
    }

    // 使用Laf内置的数据库API
    const db = cloud.database();
    
    // 查询笔记
    const result = await db.collection('notes')
      .where({ openid: openid })
      .orderBy('createTime', 'desc')
      .get();
    
    return { code: 0, data: result.data };
  } catch (err) {
    console.error('getNotes云函数执行失败:', err);
    return { code: 500, msg: `内部服务器错误: ${err.message}` };
  }
}