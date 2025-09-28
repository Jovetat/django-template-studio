# 🎨 Django Template Studio

一个简单易用的Django模板开发辅助工具，支持实时预览和热更新。

## ✨ 特性

- 🔥 **实时热更新** - 修改模板文件立即在浏览器中看到效果
- 🚀 **零配置启动** - 无需复杂配置，开箱即用
- 📱 **直观预览** - 通过URL路径直接访问模板预览
- 🎯 **专注开发** - 专为Django模板开发优化的简洁工具

## 🚀 快速开始

### 安装依赖

```bash
npm install
# 或
pnpm install
```

### 启动开发服务器

```bash
npm run dev
# 或
pnpm dev
```

服务器启动后，访问 [http://localhost:3000](http://localhost:3000)

## 📖 使用方法

### 1. 创建模板文件

在 `templates/` 目录下创建你的Django模板文件：

```
templates/
├── demo.html          # Django模板文件
└── demo.json          # 对应的数据文件（可选）
```

### 2. 编写Django模板

**templates/demo.html**
```html
<!DOCTYPE html>
<html>
<head>
    <title>{{ title }}</title>
</head>
<body>
    <h1>{{ heading }}</h1>
    <p>{{ content }}</p>

    {% for item in items %}
    <div>
        <strong>{{ item.name }}:</strong> {{ item.value }}
    </div>
    {% endfor %}
</body>
</html>
```

### 3. 配置数据文件

**templates/demo.json**
```json
{
  "title": "我的页面",
  "heading": "欢迎使用Django Template Studio",
  "content": "这是一个示例页面",
  "items": [
    {"name": "功能1", "value": "实时预览"},
    {"name": "功能2", "value": "热更新"}
  ]
}
```

### 4. 预览模板

访问 `http://localhost:3000/demo` 即可预览你的模板。

## 🎯 核心功能

### 路由系统

- **首页**: `http://localhost:3000/` - 显示所有可用模板列表
- **模板预览**: `http://localhost:3000/模板名` - 直接预览指定模板

### 热更新

- 修改 `.html` 模板文件 → 浏览器自动刷新
- 修改 `.json` 数据文件 → 浏览器自动刷新
- 实时同步，无需手动刷新

### 支持的Django语法

- 变量渲染: `{{ variable }}`
- 循环: `{% for item in items %}...{% endfor %}`
- 条件: `{% if condition %}...{% endif %}`
- 条件分支: `{% elif %}`, `{% else %}`

## 📁 项目结构

```
django-template-studio/
├── src/
│   ├── index.js              # 主服务器文件
│   ├── template-renderer.js  # 模板渲染工具
│   └── page/                 # 页面模板
│       ├── index.html        # 首页模板
│       └── error.html        # 错误页面模板
├── templates/                # Django模板目录
│   ├── demo.html            # 示例模板
│   └── demo.json            # 示例数据
├── package.json
└── README.md
```

## 🛠️ 开发

### 添加新模板

1. 在 `templates/` 目录创建 `新模板.html`
2. 可选：创建对应的 `新模板.json` 数据文件
3. 访问 `http://localhost:3000/新模板` 预览

### 自定义端口

```bash
PORT=8080 npm run dev
```

## 📝 注意事项

- 模板文件必须以 `.html` 结尾
- 数据文件必须是有效的JSON格式
- 模板名和数据文件名必须一致（不包括扩展名）

