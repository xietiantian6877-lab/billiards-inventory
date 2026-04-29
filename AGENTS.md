<<<<<<< HEAD
# AI 协作开发指南

本文件给后续协作开发者和 AI 代理使用，用来快速理解项目、遵循统一规则，并确保每次改动都同步更新文档。

## 1. 项目概览

项目名称：

- `TIAN MST 台球器材库存管理系统（桌面版）`

项目目标：

- 将原 Web 版库存系统改造成 Electron 桌面应用
- 所有数据和图片都保存在本地
- 支持离线使用
- 支持库存看板、出库、打印、售卖单、导入导出

## 2. 技术栈

- React 19
- TypeScript 5
- Tailwind CSS 3
- Electron 28
- Vite 5
- Lucide React
- Framer Motion
- xlsx
- JSZip
- 本地 JSON 数据库存储

## 3. 关键目录

```text
src/main/main.ts
src/main/preload.ts
src/main/database/json-db.ts
src/renderer/src/App.tsx
src/renderer/src/components/
src/renderer/src/lib/
src/renderer/src/types/
```

## 4. 架构约定

### 主进程

负责：

- 创建窗口
- IPC
- 文件上传
- 文件删除
- 数据整包导入导出
- 本地数据库操作

### 预加载脚本

负责：

- 暴露 `window.electronAPI`

### 渲染进程

负责：

- 页面 UI
- 看板交互
- 出库与打印预览
- 售卖单历史页

### 本地 Firebase 适配层

通过兼容接口把渲染层和 Electron IPC 连接起来，尽量减少对旧 Web 代码的侵入。

## 5. 关键业务规则

### 库存

- 货品删除时应同步删除对应本地图片
- 批量删除也应遵守这个规则

### 出库

- 出库会扣减库存
- 出库成功后必须自动生成售卖单

### 售卖单

- 历史打印必须沿用订单原始 `createdAt`
- 售卖单支持打印、撤销、删除

### 导入导出

- 导出只带当前仍被引用的图片
- 导入要合并品牌、货品、售卖单
- 导入后图片路径要重写到当前机器
- 导入完成后界面应立即刷新

### 打印

- 当前出库流程使用全屏打印预览
- 历史售卖单打印支持选择：
  - 售卖单
  - 出库单

## 6. 开发规则

- 优先保持类型安全
- 重要异步逻辑必须有错误处理
- 尽量不要把大量业务继续堆回 `App.tsx`
- 有复用价值的打印、看板、图片编辑逻辑优先抽组件
- 做性能优化时，不能破坏既有交互方式

## 7. 修改后必查清单

### 修改看板后

检查：

- 虚拟滚动是否正常
- 滚动条是否抖动
- 框选是否正常
- 已选货品区是否不挤压主表

### 修改打印后

检查：

- 当前出库打印预览
- 历史售卖单打印
- 历史出库单打印
- 有图 / 无图分页
- 总金额和折扣是否一致

### 修改导入导出后

检查：

1. 导出测试包
2. 删除部分数据
3. 再导入
4. 核对品牌、货品、售卖单、图片是否恢复

## 8. 文档维护规则

这是本项目的长期约定：

- 每次修改功能、流程、命令、快捷键、打印逻辑、导入导出、目录结构、数据结构后，必须同步更新文档。
- 文档不是“最后再补”，而是功能完成的一部分。

至少要检查以下文件是否需要更新：

- `README.md`
- `QUICKSTART.md`
- `USAGE.md`
- `BUILD_GUIDE.md`
- `AGENTS.md`
=======
# AI 协助开发指南 - TIAN MST 台球器材管理系统桌面版

## 项目概览

本项目是将原 Web 版台球器材库存管理系统改造为 Electron 桌面应用,所有数据存储在本地,无需联网即可使用。

## 技术栈

- **前端**: React 19 + TypeScript 5 + Tailwind CSS 3 + Lucide Icons + framer-motion
- **桌面框架**: Electron 28
- **构建工具**: Vite 5
- **数据库**: 本地 JSON 文件存储 (Firebase API 适配器模式)
- **图片存储**: 本地文件系统
- **Excel 处理**: xlsx 库 + JSZip (嵌入图片提取)
- **包管理器**: pnpm

## 核心架构

### 1. Electron 进程模型

- **主进程** (`src/main/main.ts`): 负责窗口管理、IPC通信、数据库操作
- **预加载脚本** (`src/main/preload.ts`): 提供安全的 IPC API 桥梁
- **渲染进程** (`src/renderer/`): React 前端应用

### 2. 本地数据库

使用 JSON 文件存储,位于 `src/main/database/json-db.ts`:
- 数据库文件: `{userData}/database/data.json`
- 支持品牌、球杆、订单三种数据表
- 提供完整的 CRUD 操作

### 3. IPC API

通过预加载脚本暴露给渲染进程的 API:

```typescript
window.electronAPI.brands.*     // 品牌管理
window.electronAPI.cues.*       // 球杆管理
window.electronAPI.orders.*     // 订单管理
window.electronAPI.file.upload  // 图片上传
window.electronAPI.database.*   // 备份恢复
```

## 开发指南

### 启动开发环境

```bash
pnpm run dev
```

这将:
1. 启动 Vite 开发服务器 (端口 3000)
2. 编译 Electron 主进程 (监听模式)
3. 启动 Electron 应用窗口

### 构建和打包

```bash
# 构建前端和主进程
pnpm run build

# 打包为 exe 安装程序
pnpm run dist
```

打包后的文件位于 `release/` 目录。

## 关键业务逻辑

### 1. 数据持久化

- 所有数据自动保存到本地 JSON 文件
- 图片上传后保存到本地 uploads 目录
- 支持手动备份和恢复数据

### 2. Excel 导入优化

- 文件大小限制: 20MB
- 使用顺序循环处理,避免内存溢出
- 自动字段映射
- 多Sheet支持 + 每个Sheet独立映射
- 嵌入图片提取 (WPS DISPIMG + 标准Excel Drawing 双模式)
- 导入进度条显示

### 3. 出库打印系统

- 出库打印面板: 支持单品折扣 + 总折扣 + 购买方
- 全屏打印预览页面
- 出库按钮在打印面板内 (打印旁边)
- 打印面板数据持久化 (关闭再打开不丢失)
- 撤销售卖: 自动恢复库存

### 4. 商品看板

- 库存总览: 按型号/款式分组
- 点击品类查看详情,右上角显示"返回"
- "已选货品"/"清空"固定不随内容滚动
- 左右区域独立垂直滚动,无水平滚动
- 隐藏所有滚动条

### 3. 图片上传

- 大小限制: 10MB
- 存储位置: `{userData}/uploads/`
- 返回相对路径: `/uploads/filename.jpg`

## 常见问题处理

### 1. 数据库相关问题

**问题**: 数据库文件损坏
**解决**: 
```typescript
// 删除数据库文件,应用会自动重建
const dbPath = path.join(app.getPath('userData'), 'database', 'data.json');
fs.unlinkSync(dbPath);
```

### 2. 图片上传失败

**问题**: 图片无法上传或显示
**检查**:
- uploads 目录是否存在
- 文件权限是否正确
- 文件大小是否超过 10MB

### 3. 打包后资源路径错误

**问题**: 打包后图片或样式无法加载
**解决**: 确保 vite.config.ts 中 `base: './'` 配置正确

## 代码规范

1. **类型安全**: 所有 IPC 通信都有完整的 TypeScript 类型定义
2. **错误处理**: 所有异步操作都包含 try-catch
3. **用户反馈**: 使用 alert 提供操作反馈
4. **状态管理**: 使用 React hooks 管理本地状态

## 性能优化建议

1. **大文件处理**: 对于大量数据,考虑分页加载
2. **图片压缩**: 可在主进程添加图片压缩功能
3. **数据索引**: 为常用查询字段添加索引

## 与原 Web 版本的差异

| 功能 | Web 版本 | 桌面版 |
|------|---------|--------|
| 数据库 | Firebase Firestore | 本地 JSON |
| 认证 | Firebase Auth | 本地管理 |
| 文件存储 | 服务器 public/uploads | 用户数据目录 |
| 网络依赖 | 必须联网 | 完全离线 |

## 后续优化方向

1. 实现数据同步功能
2. 添加自动备份功能
3. 支持多用户管理
4. 添加系统托盘功能
5. 实现自动更新机制
>>>>>>> 1e30770fd4a54f75e99361e31a73e0990b60872d
