// 빌드: src/ 의 분리된 파일(HTML 템플릿, CSS, JS, 초기 상태)을 하나의 단일 HTML로 합칩니다.
// 외부 의존성이 없어 npm install 없이 `node scripts/build.mjs` 로 실행됩니다.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const tpl = read('src/index.html');
const css = read('src/styles.css');
const app = read('src/app.js');
const baked = read('src/baked-state.js').trim();

function must(placeholder) {
  if (!tpl.includes(placeholder)) throw new Error(`템플릿에 ${placeholder} 가 없습니다.`);
}
['<!-- @@CSS@@ -->', '<!-- @@BAKED@@ -->', '<!-- @@APP@@ -->'].forEach(must);

// 인라인 스크립트 안에 </script 가 있으면 HTML 파싱이 깨지므로 이스케이프
if (/<\/script/i.test(app)) throw new Error('app.js 안에 </script 문자열이 있습니다. 이스케이프가 필요합니다.');
if (/<\/style/i.test(css)) throw new Error('styles.css 안에 </style 문자열이 있습니다.');

const html = tpl
  .replace('<!-- @@CSS@@ -->', () => `<style>\n${css}</style>`)
  .replace('<!-- @@BAKED@@ -->', () => `<script id="arch-baked-state">${baked}</script>`)
  .replace('<!-- @@APP@@ -->', () => `<script>\n${app}</script>`);

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/index.html'), html, 'utf8');
writeFileSync(join(root, 'dist/건축도면_단일앱_v2_2026.html'), html, 'utf8');
console.log(`built dist/index.html (${(html.length / 1024).toFixed(1)} KB)`);
