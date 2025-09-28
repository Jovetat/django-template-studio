const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const fs = require('fs-extra');
const chokidar = require('chokidar');
const nunjucks = require('nunjucks');
const TemplateRenderer = require('./template-renderer');

class DjangoTemplateStudio {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIo(this.server);
    this.port = process.env.PORT || 3000;
    this.templatesPath = path.join(__dirname, '../templates');
    this.renderer = new TemplateRenderer();
    
    // 配置Nunjucks
    this.env = nunjucks.configure(this.templatesPath, {
      autoescape: true,
      watch: false
    });
    
    this.setupRoutes();
    this.setupSocket();
    this.setupFileWatcher();
  }

  setupRoutes() {
    // 主页 - 显示可用的模板列表
    this.app.get('/', async (req, res) => {
      try {
        const templates = await this.getAvailableTemplates();
        const html = await this.renderer.renderIndexPage(templates, this.port);
        res.send(html);
      } catch (error) {
        res.status(500).send('服务器错误: ' + error.message);
      }
    });

    // 动态路由 - 渲染指定的模板
    this.app.get('/:templateName', async (req, res) => {
      const templateName = req.params.templateName;
      
      try {
        const html = await this.renderTemplateByName(templateName);
        const htmlWithHotReload = this.renderer.addHotReloadScript(html, templateName);
        res.send(htmlWithHotReload);
      } catch (error) {
        const errorHtml = await this.renderer.renderErrorPage(templateName, error.message);
        res.status(404).send(errorHtml);
      }
    });
  }

  setupSocket() {
    this.io.on('connection', (socket) => {
      console.log('客户端连接');
    });
  }

  setupFileWatcher() {
    // 确保目录存在
    fs.ensureDirSync(this.templatesPath);
    
    // 监听模板文件变化
    chokidar.watch([
      path.join(this.templatesPath, '**/*.html'),
      path.join(this.templatesPath, '**/*.json')
    ]).on('change', (filePath) => {
      const fileName = path.basename(filePath, path.extname(filePath));
      console.log(`📝 文件变化: ${path.relative(this.templatesPath, filePath)}`);
      
      // 通知所有客户端更新
      this.io.emit('template-updated', { 
        templateName: fileName,
        filePath: filePath 
      });
    });
  }

  async getAvailableTemplates() {
    try {
      const files = await fs.readdir(this.templatesPath);
      const templates = [];
      
      for (const file of files) {
        if (file.endsWith('.html')) {
          const name = path.basename(file, '.html');
          templates.push({ name, file });
        }
      }
      
      return templates;
    } catch (error) {
      return [];
    }
  }

  async renderTemplateByName(templateName) {
    const templateFile = path.join(this.templatesPath, `${templateName}.html`);
    const dataFile = path.join(this.templatesPath, `${templateName}.json`);
    
    // 检查模板文件是否存在
    if (!await fs.pathExists(templateFile)) {
      throw new Error(`模板文件不存在: ${templateName}.html`);
    }
    
    // 读取模板内容
    const templateContent = await fs.readFile(templateFile, 'utf8');
    
    // 读取数据文件（如果存在）
    let context = {};
    if (await fs.pathExists(dataFile)) {
      try {
        const dataContent = await fs.readFile(dataFile, 'utf8');
        context = JSON.parse(dataContent);
      } catch (error) {
        console.warn(`数据文件解析失败: ${templateName}.json`, error.message);
      }
    }
    
    return this.renderTemplate(templateContent, context);
  }

  renderTemplate(template, context) {
    try {
      // 简单的Django语法转换
      let processed = template;
      
      // 转换循环语法
      processed = processed.replace(/\{\%\s*for\s+(\w+)\s+in\s+([^%]+)\s*\%\}/g, '{% for $1 in $2 %}');
      processed = processed.replace(/\{\%\s*endfor\s*\%\}/g, '{% endfor %}');
      
      // 转换条件语法
      processed = processed.replace(/\{\%\s*if\s+([^%]+)\s*\%\}/g, '{% if $1 %}');
      processed = processed.replace(/\{\%\s*elif\s+([^%]+)\s*\%\}/g, '{% elif $1 %}');
      processed = processed.replace(/\{\%\s*else\s*\%\}/g, '{% else %}');
      processed = processed.replace(/\{\%\s*endif\s*\%\}/g, '{% endif %}');
      
      return this.env.renderString(processed, context);
    } catch (error) {
      throw new Error(`模板渲染失败: ${error.message}`);
    }
  }

  start() {
    this.server.listen(this.port, () => {
      console.log(`🎨 Django Template Studio 启动成功!`);
      console.log(`📱 访问地址: http://localhost:${this.port}`);
      console.log(`📁 模板目录: ${this.templatesPath}`);
      console.log(`🔥 热更新已启用`);
    });
  }
}

const studio = new DjangoTemplateStudio();
studio.start();
