# 个人记账小程序 - 部署和发布指南

## 一、GitHub部署步骤

### 1. 创建GitHub仓库
1. 登录GitHub账号，点击右上角「+」按钮，选择「New repository」
2. 仓库名称：建议使用 `personal-accounting-miniprogram` 或类似名称
3. 描述：个人记账微信小程序
4. 选择「Public」或「Private」（建议选择Public）
5. 不要勾选「Initialize this repository with a README」（我们会自己添加）
6. 点击「Create repository」

### 2. 初始化本地仓库
在项目根目录打开终端，执行以下命令：

```bash
# 初始化git仓库
git init

# 添加.gitignore文件（推荐使用微信小程序的.gitignore模板）
echo "# Dependencies
miniprogram_npm/
node_modules/

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

# Editor directories and files
.vscode/
.idea/
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# WeChat Mini Program
*.wxss
*.wxml
*.json
*.js.map" > .gitignore

# 添加所有文件
git add .

# 提交到本地仓库
git commit -m "Initial commit"
```

### 3. 关联GitHub远程仓库
在终端执行以下命令（替换为你的仓库URL）：

```bash
# 关联远程仓库
git remote add origin https://github.com/your-username/personal-accounting-miniprogram.git

# 推送到GitHub
git push -u origin main
```

### 4. 验证部署
访问你的GitHub仓库地址，确认代码已成功推送。

## 二、Laf云函数部署

### 1. 登录Laf云平台
访问 [Laf云平台](https://laf.dev/)，使用微信或GitHub登录。

### 2. 创建云应用
1. 点击「新建应用」
2. 应用名称：建议使用 `personal-accounting`
3. 运行时：选择 `Node.js 16` 或更高版本
4. 点击「创建」

### 3. 配置环境变量
1. 进入应用管理页面，点击「环境变量」
2. 添加以下环境变量：
   - `WECHAT_APPID`：你的微信小程序AppID
   - `WECHAT_APPSECRET`：你的微信小程序AppSecret
3. 点击「保存」

### 4. 创建云函数
1. 进入「云函数」页面，点击「新建函数」
2. 依次创建以下云函数：
   - `wxLogin`
   - `saveRecord`
   - `getRecords`
   - `saveNote`
   - `getNotes`
3. 点击每个函数，将项目根目录下对应的 `.js` 文件内容复制到函数编辑器中
4. 点击「部署」按钮部署云函数

### 5. 创建数据库集合
1. 进入「数据库」页面，点击「新建集合」
2. 依次创建以下集合：
   - `records`：用于存储记账记录
   - `notes`：用于存储笔记
3. 不需要配置索引，使用默认设置即可

### 6. 获取API地址
1. 进入「设置」页面，找到「访问域名」
2. 复制域名，例如：`your-app-id.laf.dev`
3. 将小程序中的云函数请求地址更新为该域名

## 三、微信小程序发布流程

### 1. 配置小程序项目
1. 打开微信开发者工具，导入项目
2. AppID：填写你的微信小程序AppID
3. 项目名称：个人记账小助手
4. 项目目录：选择本地项目根目录
5. 点击「导入」

### 2. 测试小程序
1. 确保所有功能正常：登录、记账、查看账单、记事本等
2. 检查控制台是否有错误
3. 在不同设备上测试数据同步功能

### 3. 上传代码
1. 点击微信开发者工具右上角的「上传」按钮
2. 版本号：建议使用语义化版本号，如 `1.0.0`
3. 版本描述：个人记账小程序初始版本
4. 点击「上传」

### 4. 提交审核
1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入「版本管理」-「开发版本」
3. 找到刚刚上传的版本，点击「提交审核」
4. 填写审核信息：
   - 服务类目：选择「生活服务」-「记账」
   - 申请原因：个人记账小程序，用于记录日常收支和笔记
   - 其他信息：根据实际情况填写
5. 点击「提交审核」

### 5. 发布上线
1. 审核通过后，进入「版本管理」-「审核版本」
2. 点击「发布」按钮
3. 填写发布描述，点击「确认发布」

## 四、后续维护

### 1. 代码更新流程
```bash
# 修改代码后，提交到本地仓库
git add .
git commit -m "更新描述"

# 推送到GitHub
git push origin main

# 同时更新Laf云函数（如果有云函数修改）
# 进入Laf云平台，更新对应的云函数代码，点击「部署」
```

### 2. 小程序版本更新
1. 在微信开发者工具中修改代码
2. 上传新的版本（版本号递增，如 `1.0.1`）
3. 提交审核，审核通过后发布

## 五、常见问题

### 1. 云函数调用失败
- 检查云函数代码是否正确
- 检查环境变量是否配置
- 检查数据库集合是否存在
- 查看Laf云平台的日志

### 2. 登录失败
- 检查微信小程序AppID和AppSecret是否正确
- 检查网络连接
- 查看微信开发者工具的控制台错误

### 3. 数据不同步
- 检查云函数是否正确返回数据
- 检查数据库查询条件是否正确
- 确保同一微信账号在不同设备上获得相同的openid

## 六、技术支持

如果遇到问题，可以参考以下资源：
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [Laf云平台文档](https://docs.laf.dev/)
- [GitHub帮助文档](https://docs.github.com/)

---

**祝你部署顺利！** 🎉