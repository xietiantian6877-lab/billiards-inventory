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

```json
"electronDownload": {
  "mirror": "https://npmmirror.com/mirrors/electron/"
}
```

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

## 13. 桌面窗口与列宽排错

- 打包版右上角窗口按钮样式异常时，先检查 `src/main/main.ts` 是否仍使用默认 `BrowserWindow` 标题栏配置。
- 看板列宽拖不动时，先检查 `src/renderer/src/index.css` 里的 `.resize-handle` 是否仍是全局样式。
- `src/renderer/src/components/live-board/LiveBoard.tsx` 中表头和行内容必须共用同一套像素 `gridTemplateColumns`，否则分割线会错位。
- 搜索区下方的“已选择 / 全选 / 反选 / Ctrl+Z”操作栏应保留在 `App.tsx` 顶部搜索区，不要重新塞回 `LiveBoard.tsx` 的滚动表格里。
- 后台管理切回普通模式前，如果仍在表格编辑态，当前实现会自动调用保存逻辑，再退出管理模式。
- Excel 导入预览弹窗支持最小化到左侧 `TIAN MST` 下方；如果这个按钮消失，优先检查 `isImportPreviewMinimized` 相关状态和渲染条件。
- 字段映射弹窗顶部应始终保留 1 条实时样例预览，用来核对当前映射是否命中正确列。
