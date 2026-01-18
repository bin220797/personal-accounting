// saveRecord 云函数 - 用于保存记账记录
// 这是Laf云函数格式，直接复制到Laf云平台的saveRecord函数中

import cloud from '@lafjs/cloud';

export default async function (ctx) {
  try {
    const { record } = ctx.body;
    if (!record) {
      return { code: 400, msg: '缺少record参数' };
    }

    // 使用Laf内置的数据库API
    const db = cloud.database();
    
    // 保存记录到数据库
    const result = await db.collection('records').add(record);
    
    return { code: 0, data: result };
  } catch (err) {
    console.error('saveRecord云函数执行失败:', err);
    return { code: 500, msg: `内部服务器错误: ${err.message}` };
  }
}