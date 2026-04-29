# 打包加速指南

## 🚀 为什么打包慢？

从你的截图可以看到，打包正在下载 **Electron 运行时（108MB）**：

```
• downloading url=https://github.com/electron/electron/releases/download/v28.3.3/electron-v28.3.3-win32-x64.zip
  size=108 MB parts=8
```

### 原因：
1. **首次打包需要下载Electron**（约108MB）
2. **从GitHub下载**，国内速度很慢
3. **只需要下载一次**，后续打包会快很多

## ✅ 已配置的加速方案

我已经为你添加了以下配置：

### 1. package.json 中添加镜像配置
```json
"electronDownload": {
  "mirror": "https://npmmirror.com/mirrors/electron/"
}
```

### 2. 创建 .npmrc 文件
```
electron_mirror=https://npmmirror.com/mirrors/electron/
```

### 3. 使用淘宝镜像加速
现在重新运行打包命令：

```bash
# 清理缓存
pnpm run clean

# 重新打包（会从国内镜像下载）
pnpm run dist
```

## 📊 预期效果

- ✅ **下载速度提升**：从几KB/s → 几MB/s
- ✅ **打包时间缩短**：从1小时+ → 5-10分钟
- ✅ **后续打包更快**：Electron已缓存，无需重复下载

## 🛠️ 其他加速技巧

### 方案1：手动下载Electron
如果镜像仍然慢，可以手动下载：

1. 访问：https://npmmirror.com/mirrors/electron/
2. 下载对应版本：`electron-v28.3.3-win32-x64.zip`
3. 放到缓存目录：
   - **Windows**: `C:\Users\[用户名]\AppData\Local\electron\Cache\`
   - **Mac**: `~/Library/Caches/electron/`
   - **Linux**: `~/.cache/electron/`

### 方案2：使用代理
如果你有代理，可以设置：

```bash
# 设置代理
set HTTP_PROXY=http://127.0.0.1:7890
set HTTPS_PROXY=http://127.0.0.1:7890

# 然后打包
pnpm run dist
```

## 📝 打包进度说明

打包过程分为几个阶段：

1. **下载Electron**（首次） ← 你现在在这里
2. **编译前端代码**
3. **打包资源文件**
4. **生成安装程序**

## 🎯 现在怎么做？

### 选项A：等待当前打包完成
如果已经开始下载，可以等待完成（虽然慢但一定能完成）

### 选项B：取消并使用加速（推荐）
```bash
# 按 Ctrl+C 取消当前打包

# 清理缓存
pnpm run clean

# 使用加速重新打包
pnpm run dist
```

## ⚠️ 注意事项

- **首次打包最慢**：需要下载Electron
- **后续打包很快**：缓存已存在
- **打包时间正常范围**：
  - 首次：5-15分钟（国内镜像）
  - 后续：1-3分钟

## 💡 快速验证

打包完成后，会在 `release/` 目录生成：
- `win-unpacked/` - 绿色版（直接运行）
- `台球器材库存管理系统 Setup x.x.x.exe` - 安装包

现在你可以选择等待或者使用加速方案重新打包！
