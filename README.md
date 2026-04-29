<<<<<<< HEAD
# TIAN MST 台球器材库存管理系统（桌面版）

本项目是一个基于 Electron 的离线库存管理桌面应用，用于管理台球器材的品类、货品、库存、出库、打印、售卖单、Excel 导入导出和本地图片。

和原 Web 版本不同，这个项目不依赖 Firebase 在线服务，所有数据都保存在本机，断网也可以正常使用。

## 文档导航

- [QUICKSTART.md](./QUICKSTART.md)
  5 分钟快速启动、首次运行、最短操作路径。
- [USAGE.md](./USAGE.md)
  面向日常使用者的完整操作手册。
- [BUILD_GUIDE.md](./BUILD_GUIDE.md)
  面向开发、打包、发布、排错的说明。
- [AGENTS.md](./AGENTS.md)
  面向后续协作开发者和 AI 代理的项目规则与维护约定。

## 项目定位

这个项目用于管理台球器材库存，核心目标是：

- 离线可用
- 本地保存数据和图片
- 快速导入 Excel
- 快速选货、出库、打印
- 生成售卖单并支持后续查询与重打

## 当前功能总览

### 货品与库存

- 品类管理：新建、重命名、删除
- 货品管理：新增、编辑、删除、批量删除
- 图片管理：上传、本地保存、点击大图编辑、旋转、裁切、保存覆盖
- 库存看板：按品类浏览、搜索、库存条、预警状态、单价展示
- 库存总览：按 `型号 / 款式` 分组查看

### 选货与看板交互

- 类 Windows 的拖拽框选多选
- 选中区与主表独立滚动
- 支持 `Ctrl + Z` 撤销上一次新增选中
- 支持 `Ctrl + 鼠标滚轮` 调整展示密度
- 列宽可拖动调整
- 图片点击进入编辑

### 打印与出库

- 出库面板：购买方、统一折扣、总折扣、单品折扣
- 全屏打印预览
- 支持两类历史打印：
  - 售卖单
  - 出库单
- 历史打印会沿用订单第一次创建时的 `createdAt`
- 出库时会自动：
  - 扣减库存
  - 生成售卖单

### 售卖单

- 自动记录购买方、货品、数量、价格、折扣、备注、时间
- 支持展开查看明细
- 支持重打
- 支持撤销售卖并恢复库存
- 支持删除历史售卖单

### Excel 与数据导入导出

- Excel 导入
- 粘贴表格导入
- 多 Sheet 导入
- 字段映射
- 编辑表格后，新增或修改的列名会同步到下一步字段映射
- 重复选择同一个 Excel 文件也会重新触发导入
- 嵌入图片提取
- 导出整包数据：
  - `data.json`
  - `uploads/`
- 导入整包数据：
  - 品类
  - 货品
  - 售卖单
  - 图片
- 导入时自动去重
- 导入后界面立即刷新

## 技术栈

- Electron 28
- React 19
- TypeScript 5
- Vite 5
- Tailwind CSS 3
- Lucide React
- Framer Motion
- xlsx
- JSZip
- 本地 JSON 文件数据库

## 目录结构

```text
.
├─ src/
│  ├─ main/
│  │  ├─ main.ts                 # Electron 主进程
│  │  ├─ preload.ts              # 预加载脚本 / IPC 桥
│  │  └─ database/
│  │     └─ json-db.ts           # 本地 JSON 数据库
│  ├─ renderer/
│  │  └─ src/
│  │     ├─ App.tsx              # 主应用
│  │     ├─ main.tsx             # React 入口
│  │     ├─ index.css            # 全局样式
│  │     ├─ lib/                 # 本地 Firebase 适配层等
│  │     ├─ types/               # Electron 全局类型等
│  │     └─ components/          # UI 与业务组件
│  └─ shared/
│     └─ types.ts                # 共享类型
├─ public/
│  └─ icon.ico
├─ README.md
├─ QUICKSTART.md
├─ USAGE.md
├─ BUILD_GUIDE.md
└─ AGENTS.md
```

## 运行方式

### 开发模式

```bash
pnpm install
pnpm run dev
```

会同时启动：

- Vite 开发服务器：`http://localhost:5000`
- Electron 主进程 TypeScript 监听编译
- Electron 应用窗口

### 构建
=======
# 台球器材库存管理系统 - 桌面版

这是一个将 Web 应用转换为 Electron 桌面应用的版本,所有数据存储在本地,无需联网即可使用。

## 功能特性

- ✅ **品牌管理** - 创建、编辑、删除产品品牌
- ✅ **货品管理** - 完整的 CRUD 操作,支持图片上传
- ✅ **Excel 导入** - 批量导入货品数据
- ✅ **库存管理** - 实时查看和编辑库存
- ✅ **打印功能** - 生成订货单并打印
- ✅ **本地存储** - 所有数据保存在本地 JSON 文件中
- ✅ **数据备份** - 支持数据导出和恢复

## 技术栈

- **Electron** - 桌面应用框架
- **React 19** - 前端框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **本地 JSON 数据库** - 替代 Firebase Firestore

## 开发指南

### 环境要求

- Node.js 18+
- pnpm (推荐) 或 npm

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
pnpm run dev
```

这将同时启动:
- Vite 开发服务器 (http://localhost:3000)
- Electron 主进程编译 (监听模式)
- Electron 应用窗口

### 构建应用
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d

```bash
pnpm run build
```

<<<<<<< HEAD
### 直接运行构建结果

```bash
pnpm run start
```

### 打包安装程序
=======
### 打包为 EXE
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d

```bash
pnpm run dist
```

<<<<<<< HEAD
打包输出目录：

```text
release/
```

## 数据与图片存储位置

应用运行时使用 `app.getPath('userData')` 作为用户数据目录。

核心文件：

- 数据库：`{userData}/database/data.json`
- 图片目录：`{userData}/uploads/`

常见 Windows 路径示例：

```text
C:\Users\<用户名>\AppData\Roaming\台球器材库存管理系统\
```

实际路径以 Electron 运行时的 `userData` 目录为准。

## 数据模型

### Brand

- `id`
- `name`
- `order`

### Cue

- `id`
- `brandId`
- `name`
- `model`
- `style`
- `imageUrl`
- `tipDiameter`
- `stock`
- `price`
- `createdAt`
- `updatedAt`

### Order

- `id`
- `buyer`
- `items`
- `totalAmount`
- `totalQuantity`
- `totalDiscount`
- `createdAt`
- `status`

## 核心业务约定

### 1. 出库和售卖单

- “出库”会减少库存
- 出库成功后会自动生成一张售卖单
- 售卖单保存创建时间，后续打印沿用原时间

### 2. 导出和导入

- 导出时只会带上当前仍被货品或订单引用的图片
- 删除货品时会同步删除对应本地图片
- 导入时会：
  - 合并品类
  - 合并货品
  - 导入售卖单
  - 复制图片到当前机器的 `uploads`
  - 重写图片路径到当前机器

### 3. 打印

- 当前看板中的“打印预览”主要用于当前出库单据
- 售卖单历史打印支持选择：
  - 售卖单
  - 出库单
- 售卖单打印版式与当前预览版式保持一致

## 常见问题

### 打开应用白屏

优先检查：

- 最近是否修改了 `App.tsx`
- 终端是否有 React 运行时报错
- 是否存在未通过的 TypeScript 改动

建议执行：

```bash
pnpm run dev
```

直接看终端报错。

### 导入导出没反应

优先检查：

- 你选择的是整个文件夹，而不是只选 `data.json`
- 文件夹内是否包含：
  - `data.json`
  - `uploads/`
- 导入同一份数据时会自动去重，可能提示“无新增”

### 图片显示异常

优先检查：

- `uploads` 目录是否存在
- 图片文件是否仍在本地
- 导入后图片路径是否已重写到当前机器

### 打包慢

第一次打包需要下载 Electron 运行时，后续会快很多。详见 [BUILD_GUIDE.md](./BUILD_GUIDE.md)。

## 文档维护约定

从现在开始，本项目遵循以下规则：

- 只要修改了功能、流程、命令、截图、快捷键、数据结构、导入导出、打印逻辑或目录结构，就必须同步更新相关 Markdown 文档。
- 文档优先更新顺序：
  1. `README.md`
  2. `QUICKSTART.md`
  3. `USAGE.md`
  4. `BUILD_GUIDE.md`
  5. `AGENTS.md`
- 如果改动只影响某一类读者，可以只更新对应文档；如果影响全局认知，必须更新 `README.md`。
=======
打包后的安装包位于 `release/` 目录下。

## 项目结构

```
billiards-inventory-desktop/
├── src/
│   ├── main/              # Electron 主进程
│   │   ├── main.ts        # 主进程入口
│   │   ├── preload.ts     # 预加载脚本
│   │   └── database/      # 本地数据库
│   │       └── json-db.ts # JSON 数据库实现
│   ├── renderer/          # 渲染进程 (前端)
│   │   └── src/
│   │       ├── App.tsx    # 主应用组件
│   │       ├── main.tsx   # React 入口
│   │       └── index.css  # 样式文件
│   └── shared/            # 共享类型定义
│       └── types.ts
├── public/                # 静态资源
│   └── uploads/           # 上传图片存储目录
├── database/              # 数据库文件 (运行时创建)
├── index.html             # HTML 入口
├── package.json           # 项目配置
├── vite.config.ts         # Vite 配置
├── tailwind.config.js     # Tailwind 配置
└── tsconfig.json          # TypeScript 配置
```

## 数据存储

### 数据库位置

应用数据存储在用户数据目录下:

- **Windows**: `C:\Users\[用户名]\AppData\Roaming\billiards-inventory-desktop\database\data.json`
- **macOS**: `~/Library/Application Support/billiards-inventory-desktop/database/data.json`
- **Linux**: `~/.config/billiards-inventory-desktop/database/data.json`

### 图片存储

上传的图片存储在:

- **Windows**: `C:\Users\[用户名]\AppData\Roaming\billiards-inventory-desktop\uploads\`
- **macOS**: `~/Library/Application Support/billiards-inventory-desktop/uploads/`
- **Linux**: `~/.config/billiards-inventory-desktop/uploads/`

### 数据备份

在应用中点击"数据库备份"可以导出 JSON 文件,点击"数据库恢复"可以导入备份文件。

## 与原 Web 版本的差异

1. **数据库** - 从 Firebase Firestore 改为本地 JSON 文件存储
2. **用户认证** - 移除了 Firebase Auth,改为本地管理模式
3. **文件上传** - 图片直接保存到本地文件系统
4. **网络依赖** - 完全离线可用,无需网络连接

## 常见问题

### 1. 应用无法启动

确保已安装所有依赖:
```bash
pnpm install
```

### 2. 图片上传失败

检查 uploads 目录权限,确保应用有写入权限。

### 3. 数据丢失

定期使用"数据库备份"功能导出数据,避免意外丢失。

## 开发者信息

本项目基于原 Web 版本改造,使用 Electron 打包为桌面应用。
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d

## 许可证

MIT
