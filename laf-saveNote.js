// saveNote 云函数 - 用于保存笔记
// 使用正确的Laf云平台语法

import cloud from '@lafjs/cloud';

export default async function (ctx: FunctionContext) {
  try {
    const { note } = ctx.body;
    if (!note) {
      return { code: 400, msg: '缺少note参数' };
    }

    // 使用Laf内置的数据库API
    const db = cloud.database();
    
    // 保存笔记到数据库
    const result = await db.collection('notes').add(note);
    
    return { code: 0, data: result };
  } catch (err) {
    console.error('saveNote云函数执行失败:', err);
    return { code: 500, msg: `内部服务器错误: ${err.message}` };
  }
}