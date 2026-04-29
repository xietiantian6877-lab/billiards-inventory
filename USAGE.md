# 台球器材库存管理系统 - 使用指南

## 快速开始

### 1. 开发模式运行

```bash
# 进入项目目录
cd /workspace/projects/billiards-inventory-desktop

# 安装依赖(如果还没有安装)
pnpm install

# 启动开发模式
pnpm run dev
```

这将同时启动:
- Vite 开发服务器 (前端)
- Electron 主进程编译
- Electron 应用窗口

### 2. 构建生产版本

```bash
# 构建前端和主进程
pnpm run build

# 启动构建后的应用
pnpm run start
```

### 3. 打包为 EXE 安装程序

```bash
# 打包为 Windows 安装程序
pnpm run dist
```

打包后的安装程序位于 `release/` 目录。

## 核心功能使用

### 品牌管理

1. **创建品牌**
   - 点击侧边栏底部的"+ 新建品类"按钮
   - 输入品牌名称并保存

2. **删除品牌**
   - 进入"后台管理"模式
   - 点击品牌旁边的删除按钮
   - 注意:必须先清空该品牌下的所有货品

### 货品管理

1. **添加货品**
   - 进入"后台管理"模式
   - 点击"新增货品"按钮
   - 填写货品信息(名称、型号、款式、价格、库存)
   - 可以上传货品图片

2. **编辑货品**
   - 在货品列表中点击编辑按钮(铅笔图标)
   - 修改信息后点击"保存"

3. **删除货品**
   - 单个删除: 点击删除按钮(垃圾桶图标)
   - 批量删除: 勾选多个货品后点击"删除选中"

### Excel 导入

1. 准备 Excel 文件,包含以下列:
   - 名称(必需)
   - 型号
   - 款式
   - 价格
   - 库存
   - 图片链接(可选)

2. 点击"导入Excel"按钮
3. 选择文件并上传
4. 在弹出的对话框中映射字段
5. 点击"开始导入"

**注意**: 
- 文件大小限制: 20MB
- 建议拆分大文件以提高导入速度

### 图片上传

- 点击"上传图片"按钮
- 选择本地图片文件
- 支持 JPG、PNG 等常见格式
- 图片大小限制: 10MB

## 数据存储

### 数据库位置

所有数据存储在用户数据目录:

- **Windows**: `C:\Users\[用户名]\AppData\Roaming\billiards-inventory-desktop\database\data.json`
- **macOS**: `~/Library/Application Support/billiards-inventory-desktop/database/data.json`
- **Linux**: `~/.config/billiards-inventory-desktop/database/data.json`

### 图片位置

上传的图片存储在:

- **Windows**: `C:\Users\[用户名]\AppData\Roaming\billiards-inventory-desktop\uploads\`
- **macOS**: `~/Library/Application Support/billiards-inventory-desktop/uploads/`
- **Linux**: `~/.config/billiards-inventory-desktop/uploads/`

### 数据备份

定期备份数据目录中的 `database/data.json` 文件。

## 常见问题

### 1. 应用无法启动

**原因**: 依赖未安装或版本不兼容

**解决**: 
```bash
# 重新安装依赖
rm -rf node_modules
pnpm install
```

### 2. 图片无法显示

**原因**: 图片路径错误或文件丢失

**解决**: 
- 检查 uploads 目录是否存在
- 确认图片文件是否完整
- 重新上传图片

### 3. 数据导入失败

**原因**: Excel 格式不正确或数据类型不匹配

**解决**:
- 确保第一行是表头
- 检查价格和库存列是否为数字
- 避免使用特殊字符

### 4. 打包失败

**原因**: 缺少必要的依赖或配置

**解决**:
```bash
# 确保先构建
pnpm run build

# 然后打包
pnpm run dist
```

## 性能优化建议

1. **大文件处理**: 将大于 10MB 的 Excel 文件拆分成多个小文件
2. **图片优化**: 上传前压缩图片,减少存储空间占用
3. **定期清理**: 删除不需要的货品和图片,保持数据库精简
4. **数据备份**: 定期导出数据备份,防止意外丢失

## 技术支持

如有问题,请检查:
1. Node.js 版本是否 >= 18
2. 所有依赖是否正确安装
3. 数据库文件是否损坏

## 项目文件结构

```
billiards-inventory-desktop/
├── src/
│   ├── main/              # Electron 主进程
│   ├── renderer/          # 前端代码
│   └── shared/            # 共享类型
├── public/                # 静态资源
├── database/              # 数据库文件(运行时)
├── package.json           # 项目配置
└── README.md              # 项目说明
```

## 下一步计划

1. 实现数据统计图表
2. 添加打印模板定制
3. 支持多语言
4. 实现自动更新功能
5. 添加数据导入导出功能
