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

```bash
pnpm run build
```

### 打包为 EXE

```bash
pnpm run dist
```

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

## 许可证

MIT
