# 懂我挑战 KnowMe · Android Beta 1.0

> **Beta 测试版：** 可能存在问题，测试结果仅供娱乐。

懂我挑战是一款轻松有趣的人格测试和默契挑战 App。完成测试，看看自己是哪种类型；也可以邀请朋友、情侣或闺蜜答题，看看你们有多同频。

## 可以玩什么

共有 **9 套人格测试**，覆盖先前六套及后来增加的题库：

- 你是哪种可爱小动物？、你的社交电量是什么类型？、你的周末灵魂是什么样的？
- 你是哪种打工人？、你的恋爱脑几级？、深夜人格。
- 你的金钱人格？、你是哪种旅行人格？、你的手机人格？

完成后可查看个性结果、生成分享卡片，并在本机查看历史。朋友、情侣和闺蜜挑战分别使用独立题库，支持邀请码、邀请二维码、结果回传和新挑战的逐题历史。

## 下载与安装

- 系统要求：Android 8.0（API 26）及以上。
- 当前版本：1.0.0（versionCode 1），包名 `com.knowme.app`。
- [打开官方网站](https://anarcaspi9-design.github.io/KnowMe-Android-Downloads/) · [下载 APK](https://github.com/anarcaspi9-design/KnowMe-Android-Downloads/releases/download/v1.0.0-beta.1/KnowMe-Android-Beta-1.0.apk) · [Beta 发布页](https://github.com/anarcaspi9-design/KnowMe-Android-Downloads/releases/tag/v1.0.0-beta.1)
- [手机安装说明](INSTALL.md) · [更新日志](CHANGELOG.md) · [隐私政策](PRIVACY.md) · [文件校验值](SHA256SUMS.txt)

无需注册或登录，不接入支付或自建服务器。挑战码包含可还原的答题信息，不是加密或身份认证，请只分享给信任的人。扫码和系统分享需要相应的设备功能或权限。

两台真实手机之间的完整扫码及结果回传尚未验证；已有模拟器测试不能代替双真机结果。旧 KMC2 挑战码需要重新发起。运营者为个人开发者，联系邮箱为 [1525515160@qq.com](mailto:1525515160@qq.com)；查看 [已知限制](CHANGELOG.md) 了解更多。

## 网站构建

本仓库使用 Node.js 将源文件构建为 `docs/` 中的静态网站，不依赖 Jekyll。运行 `node scripts/build-site.cjs` 构建；GitHub Pages 发布源为 `main` 分支的 `/docs` 目录。
