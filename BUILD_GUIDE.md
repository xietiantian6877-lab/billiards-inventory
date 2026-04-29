<<<<<<< HEAD
# 开发与打包指南

这份文档面向开发者，主要说明如何启动、构建、打包、排错，以及哪些地方最容易出问题。

## 1. 环境要求

- Node.js 18+
- pnpm
- Windows

## 2. 安装依赖

```bash
pnpm install
```

## 3. 常用命令

### 开发

```bash
pnpm run dev
```

对应脚本：

- `dev:renderer`
  启动 Vite
- `dev:main`
  监听编译 Electron 主进程

### 构建

```bash
pnpm run build
```

包含：

- `pnpm run build:renderer`
- `pnpm run build:main`

### 运行构建后的桌面程序

```bash
pnpm run start
```

### 打包

```bash
pnpm run dist
```

### 仅打包目录结构

```bash
pnpm run pack
```

## 4. 开发模式结构

开发模式下：

- Vite 运行在 `http://localhost:5000`
- Electron 主进程会加载这个地址
- `src/main/main.ts` 负责窗口与 IPC
- `src/main/preload.ts` 暴露 `window.electronAPI`
- 渲染端通过本地 Firebase 适配层读写数据

## 5. 构建产物

构建后主要输出：

- `dist/main/`
- `dist/renderer/`

打包输出目录：

- `release/`

## 6. 数据相关实现

## 1. 数据库存储

本项目使用本地 JSON 数据库：

- 文件：`{userData}/database/data.json`
- 代码：`src/main/database/json-db.ts`

## 2. 图片存储

本项目图片保存在：

- 目录：`{userData}/uploads/`

主进程负责：

- 接收 base64
- 写入本地文件
- 返回 `file://` 路径

## 3. 导入导出

主进程负责整包导入导出：

- 导出：
  - `data.json`
  - 当前仍被引用的图片
- 导入：
  - 合并品类
  - 合并货品
  - 导入售卖单
  - 复制图片
  - 重写图片路径

## 7. 打印相关实现

打印预览主要在渲染端 `App.tsx` 中完成。

目前有两条路径：

### 当前出库打印

- 通过选择货品后打开出库打印面板
- 使用全屏打印预览
- 可设置购买方、折扣、公章、纸张大小、图片宽度

### 历史售卖单打印

- 在售卖单页点击“打印”
- 先选打印类型：
  - 售卖单
  - 出库单
- 统一使用全屏打印预览框架
- 时间使用订单原始 `createdAt`

## 8. 最容易出问题的地方

## 1. 白屏

优先排查：

- `App.tsx` 中的 `useMemo` / `useEffect` 初始化顺序
- 渲染期引用了尚未定义的变量
- TypeScript 虽通过，但运行时变量为空

建议：

```bash
pnpm run dev
```

直接看终端报错。

## 2. `window.electronAPI` 不存在

优先检查：

- 是否通过 Electron 窗口打开
- `preload.js` 是否成功构建
- `main.ts` 中 `sandbox` 是否为 `false`

## 3. 图片路径异常

优先检查：

- `file://` 路径是否正确
- 导入后是否已经重写到当前机器路径
- `uploads` 中实际文件是否存在

## 4. 导入后界面无变化

优先检查：

- 是否选择了整个导出文件夹
- 是否导入了已经存在的同一份数据
- 导入提示中的新增数量是否全为 `0`

## 5. 打印分页超页

当前已经有：

- 有图 / 无图两套分页数量
- 底部容错留白

如果调整了：

- 字体
- 图片宽度
- 备注显示方式
- 合计区高度

需要重新验证分页。

## 9. 打包说明

本项目使用 `electron-builder`。

`package.json` 中已配置：

- Windows NSIS 安装包
- 安装目录可选
- 桌面快捷方式
- 开始菜单快捷方式

输出目录：

```text
release/
```

## 10. 打包慢的原因

第一次打包慢，多半是因为下载 Electron 运行时。

当前已经配置镜像：

=======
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
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
```json
"electronDownload": {
  "mirror": "https://npmmirror.com/mirrors/electron/"
}
```

<<<<<<< HEAD
如果首次打包仍慢，通常是网络原因，不是项目卡死。

## 11. 修改代码时建议同步验证

### 修改 UI 或交互后

检查：

- 看板是否还能滚动流畅
- 选货逻辑是否正常
- 已选货品区是否不挤压主表

### 修改导入导出后

检查：

1. 导出一个测试包
2. 删除一部分数据
3. 再导回去
4. 确认品牌、货品、售卖单、图片都回来

### 修改打印后

检查：

- 当前出库预览
- 历史售卖单预览
- 售卖单打印
- 出库单打印
- 有图 / 无图分页

## 12. 文档维护规则

以后每次改动以下内容时，必须同步更新文档：

- 命令
- 目录结构
- 数据流
- 打印逻辑
- 导入导出
- 订单逻辑
- 快捷键
- 主要页面结构

最少要检查：

- `README.md`
- `QUICKSTART.md`
- `USAGE.md`
- `BUILD_GUIDE.md`
=======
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
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
