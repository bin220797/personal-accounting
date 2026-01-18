// 以下是5个云函数的代码模板，您可以将这些代码部署到Laf云平台上

// 1. wxLogin 云函数 - 用于获取微信openid
function wxLogin(req, res) {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ code: 400, msg: '缺少code参数' });
    }

    // 从环境变量中获取AppID和AppSecret
    const appId = process.env.WECHAT_APPID;
    const appSecret = process.env.WECHAT_APPSECRET;

    if (!appId || !appSecret) {
      return res.status(500).json({ code: 500, msg: '环境变量未配置' });
    }

    // 调用微信官方的jscode2session接口
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${appSecret}&js_code=${code}&grant_type=authorization_code`;
    
    // 使用fetch调用微信接口
    fetch(url)
      .then(response => response.json())
      .then(data => {
        if (data.errcode) {
          return res.status(400).json({ code: data.errcode, msg: data.errmsg });
        }
        
        // 返回openid
        return res.status(200).json({ code: 0, data: { openid: data.openid } });
      })
      .catch(err => {
        console.error('调用微信接口失败:', err);
        return res.status(500).json({ code: 500, msg: '调用微信接口失败' });
      });
  } catch (err) {
    console.error('wxLogin云函数执行失败:', err);
    return res.status(500).json({ code: 500, msg: '内部服务器错误' });
  }
}

// 2. saveRecord 云函数 - 用于保存记账记录
function saveRecord(req, res) {
  try {
    const { record } = req.body;
    if (!record) {
      return res.status(400).json({ code: 400, msg: '缺少record参数' });
    }

    // 从环境变量中获取数据库连接信息（假设使用Laf内置数据库）
    // 这里使用Laf内置的数据库操作API
    const db = cloud.database();
    
    // 保存记录到数据库
    db.collection('records').add({
      data: record
    })
    .then(result => {
      return res.status(200).json({ code: 0, data: result });
    })
    .catch(err => {
      console.error('保存记录失败:', err);
      return res.status(500).json({ code: 500, msg: '保存记录失败' });
    });
  } catch (err) {
    console.error('saveRecord云函数执行失败:', err);
    return res.status(500).json({ code: 500, msg: '内部服务器错误' });
  }
}

// 3. saveNote 云函数 - 用于保存笔记
function saveNote(req, res) {
  try {
    const { note } = req.body;
    if (!note) {
      return res.status(400).json({ code: 400, msg: '缺少note参数' });
    }

    // 从环境变量中获取数据库连接信息（假设使用Laf内置数据库）
    // 这里使用Laf内置的数据库操作API
    const db = cloud.database();
    
    // 保存笔记到数据库
    db.collection('notes').add({
      data: note
    })
    .then(result => {
      return res.status(200).json({ code: 0, data: result });
    })
    .catch(err => {
      console.error('保存笔记失败:', err);
      return res.status(500).json({ code: 500, msg: '保存笔记失败' });
    });
  } catch (err) {
    console.error('saveNote云函数执行失败:', err);
    return res.status(500).json({ code: 500, msg: '内部服务器错误' });
  }
}

// 4. getRecords 云函数 - 用于获取记账记录
function getRecords(req, res) {
  try {
    const { openid, date } = req.query;
    if (!openid) {
      return res.status(400).json({ code: 400, msg: '缺少openid参数' });
    }

    // 从环境变量中获取数据库连接信息（假设使用Laf内置数据库）
    // 这里使用Laf内置的数据库操作API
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
    db.collection('records')
      .where(query)
      .orderBy('date', 'desc')
      .get()
      .then(result => {
        return res.status(200).json({ code: 0, data: result.data });
      })
      .catch(err => {
        console.error('查询记录失败:', err);
        return res.status(500).json({ code: 500, msg: '查询记录失败' });
      });
  } catch (err) {
    console.error('getRecords云函数执行失败:', err);
    return res.status(500).json({ code: 500, msg: '内部服务器错误' });
  }
}

// 5. getNotes 云函数 - 用于获取笔记
function getNotes(req, res) {
  try {
    const { openid } = req.query;
    if (!openid) {
      return res.status(400).json({ code: 400, msg: '缺少openid参数' });
    }

    // 从环境变量中获取数据库连接信息（假设使用Laf内置数据库）
    // 这里使用Laf内置的数据库操作API
    const db = cloud.database();
    
    // 查询笔记
    db.collection('notes')
      .where({ openid: openid })
      .orderBy('createTime', 'desc')
      .get()
      .then(result => {
        return res.status(200).json({ code: 0, data: result.data });
      })
      .catch(err => {
        console.error('查询笔记失败:', err);
        return res.status(500).json({ code: 500, msg: '查询笔记失败' });
      });
  } catch (err) {
    console.error('getNotes云函数执行失败:', err);
    return res.status(500).json({ code: 500, msg: '内部服务器错误' });
  }
}

// 导出云函数
module.exports = {
  wxLogin,
  saveRecord,
  saveNote,
  getRecords,
  getNotes
};