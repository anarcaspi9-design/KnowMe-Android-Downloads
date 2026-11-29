---
layout: default
title: 安装说明
permalink: /install.html
---

# 在 Android 手机上安装 KnowMe Beta

本说明对应 Beta 测试版 `KnowMe-Android-Beta-1.0.0-beta.2.apk`，适用于 Android 8.0 及以上设备。用手机即可下载安装，不需要连接电脑。

## 下载并安装

1. 用手机浏览器打开 [懂我挑战下载页](https://anarcaspi9-design.github.io/KnowMe-Android-Downloads/download.html)。
2. 点击 **立即下载 Android APK**，等待下载完成。若下载失败，可尝试页面提供的 GitHub Release 备用入口。
3. 打开浏览器的下载记录，或在手机「文件管理」的下载目录中找到 APK，点击它。
4. 如果系统提示不允许该来源安装，请阅读提示；确认信任下载来源后，根据系统引导，允许**刚才打开安装包的浏览器或文件管理器**安装应用，然后返回并点击安装。
5. 如果手机显示风险提示，请认真阅读并自行决定是否继续；受设备或系统限制的安装可能无法完成。安装完成后打开「懂我挑战」。
6. 完成安装后，可在手机设置里撤销刚才对浏览器或文件管理器开启的安装权限。使用扫码时系统可能询问相机权限，也可手动输入挑战码。

不同系统版本的名称可能不同，可以在手机设置搜索「安装未知应用」或「安装外部来源应用」：

- **华为**：文件管理安装遇到禁止提示时，可参考[华为官方说明](https://consumer.huawei.com/cn/support/content/zh-cn00766399/)检查「文件管理」的外部来源安装权限。
- **小米**：可参考[小米官方说明](https://www.mi.com/my/support/faq/details/KA-06974/)查找「安装未知应用」并为实际打开安装包的应用授权。
- **OPPO、vivo**：按安装提示进入设置，找到对应浏览器或文件管理器的外部来源安装权限；菜单名称因机型和系统而异。

如已安装相同包名但**签名不同**的旧测试版，系统会拒绝覆盖。请停止操作，不要直接卸载或清除旧应用：这样可能删除原有测试和挑战历史。此前华为真机验收使用的 Debug 包就与本 Release 包签名不同。

## 核对文件

APK 的 SHA-256 应为：

```text
9302BEAC637D616B94171866E8AC6333A9118265B51F9EE06D6CE2DA81BEEF39
```

如使用电脑核验，可在 Windows PowerShell 运行 `Get-FileHash .\KnowMe-Android-Beta-1.0.0-beta.2.apk -Algorithm SHA256`。校验值只能帮助发现文件变化，请同时确认下载来源可信。
