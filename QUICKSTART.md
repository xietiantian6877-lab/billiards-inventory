# 台球库存管理系统 - 快速开始指南

## 现在可以运行了！

✅ **项目已配置完成，前端代码保持原有结构不变**

## 运行步骤

### 1. 安装依赖（如果还没有安装）
```bash
pnpm install
```

### 2. 启动开发模式
```bash
pnpm run dev
```

这将同时启动：
- **Vite开发服务器**（前端界面）
- **Electron主进程编译**
- **Electron应用窗口**

### 3. 开始使用

应用窗口会自动打开，你可以：
- 点击右上角"后台管理"按钮进入管理模式
- 创建品牌、添加货品、导入Excel等

## 功能说明

### ✨ 完整保留原有功能
- ✅ 品牌管理（创建、编辑、删除）
- ✅ 货品管理（增删改查、图片上传）
- ✅ Excel批量导入（支持字段映射）
- ✅ 库存管理（实时编辑、库存预警）
- ✅ 打印功能（订货单打印）
- ✅ 库存总览（按型号/款式分组）

### 💾 数据存储变化
| 功能 | 原Web版本 | 桌面版 |
|------|----------|--------|
| 数据库 | Firebase Firestore | 本地JSON文件 |
| 认证 | Firebase Auth | 本地管理员 |
| 图片 | 服务器uploads | 用户数据目录 |
| 网络 | 必须联网 | 完全离线可用 |

## 常见问题

### Q: 启动后看不到窗口？
**A**: 检查终端是否有错误信息，确保端口3000没有被占用

### Q: 如何打包成EXE？
**A**: 运行 `pnpm run build` 然后运行 `pnpm run dist`

### Q: 数据存储在哪里？
**A**: 
- **Windows**: `C:\Users\[用户名]\AppData\Roaming\billiards-inventory-desktop\`
- **macOS**: `~/Library/Application Support/billiards-inventory-desktop/`
- **Linux**: `~/.config/billiards-inventory-desktop/`

### Q: 如何备份数据？
**A**: 复制上述目录中的 `database/data.json` 文件即可

## 技术说明

### 前端代码保持不变
- ✅ App.tsx 保持原有结构和格式
- ✅ 只修改了 Firebase 导入路径
- ✅ 通过适配器层实现本地数据库调用
- ✅ 所有原有功能完整保留

### 核心改动
1. **Firebase适配器** (`src/renderer/src/lib/firebase-adapter.ts`)
   - 模拟 Firebase API
   - 底层调用 Electron IPC
   - 保持原有代码不变

2. **本地数据库** (`src/main/database/json-db.ts`)
   - JSON文件存储
   - 完整CRUD操作
   - 自动持久化

## 下一步

现在就在VS Code终端中运行 `pnpm run dev` 启动应用吧！
