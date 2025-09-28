const fs = require('fs-extra');
const path = require('path');

class TemplateRenderer {
  constructor() {
    this.templatesDir = path.join(__dirname, 'page');
  }

  async renderIndexPage(templates, port) {
    const templatePath = path.join(this.templatesDir, 'index.html');
    let html = await fs.readFile(templatePath, 'utf8');

    // 生成模板列表HTML
    const templatesListHtml = templates.length > 0 ?
      templates.map(template => `
        <a href="/${template.name}" class="template-item">
          <div class="template-name">${template.name}</div>
          <div class="template-path">访问: /${template.name}</div>
        </a>
      `).join('') :
      '<p class="no-templates">暂无可用模板</p>';

    // 替换占位符
    html = html.replace('{{TEMPLATES_LIST}}', templatesListHtml);
    html = html.replace('{{PORT}}', port);

    return html;
  }

  async renderErrorPage(templateName, errorMessage) {
    const templatePath = path.join(this.templatesDir, 'error.html');
    let html = await fs.readFile(templatePath, 'utf8');

    // 替换占位符
    html = html.replace(/\{\{TEMPLATE_NAME\}\}/g, templateName);
    html = html.replace('{{ERROR_MESSAGE}}', errorMessage);

    return html;
  }

  addHotReloadScript(html, templateName) {
    const hotReloadScript = `
    <script src="/socket.io/socket.io.js"></script>
    <script>
      const socket = io();
      socket.on('template-updated', (data) => {
        if (data.templateName === '${templateName}') {
          window.location.reload();
        }
      });
    </script>
    </body>`;

    return html.replace('</body>', hotReloadScript);
  }
}

module.exports = TemplateRenderer;
