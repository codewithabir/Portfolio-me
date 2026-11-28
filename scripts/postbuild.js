import fs from 'fs';
import path from 'path';

const distDir = path.resolve('dist');
const indexHtml = path.join(distDir, 'index.html');

if (fs.existsSync(indexHtml)) {
  const htmlContent = fs.readFileSync(indexHtml, 'utf-8');

  // 1. Copy to 404.html for GitHub Pages SPA fallback
  fs.writeFileSync(path.join(distDir, '404.html'), htmlContent, 'utf-8');

  // 2. Create dist/admin/index.html with ../assets/ so /admin -> /admin/ resolves assets cleanly
  const adminDir = path.join(distDir, 'admin');
  if (!fs.existsSync(adminDir)) {
    fs.mkdirSync(adminDir, { recursive: true });
  }
  const adminHtml = htmlContent
    .replace(/(src|href)="\.\/assets\//g, '$1="../assets/');
  fs.writeFileSync(path.join(adminDir, 'index.html'), adminHtml, 'utf-8');

  console.log('✅ Generated 404.html and admin/index.html for seamless routing.');
}
