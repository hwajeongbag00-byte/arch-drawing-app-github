// 정적 점검: 문법, 필수 구조, JS가 참조하는 DOM id 존재 여부를 확인합니다.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = readFileSync(join(root, 'src/app.js'), 'utf8');
const html = readFileSync(join(root, 'dist/index.html'), 'utf8');
let failed = 0;
const fail = (msg) => { failed++; console.error('FAIL:', msg); };
const ok = (msg) => console.log('ok  :', msg);

// 1) 문법 검사 (실행하지 않고 컴파일만)
try { new vm.Script(app, { filename: 'app.js' }); ok('app.js 문법'); }
catch (e) { fail('app.js 문법 오류: ' + e.message); }

// 2) 필수 구조
['<!DOCTYPE html>', '<style>', '<script id="arch-baked-state">', '<script>', '</html>']
  .forEach(s => html.includes(s) ? ok(`구조 ${s}`) : fail(`누락 ${s}`));

// 3) JS가 참조하는 DOM id가 HTML에 있는지 확인 (동적으로 만드는 id는 예외)
const dynamic = new Set(['printFrame', 'arch-root']);
const refs = new Set([
  ...[...app.matchAll(/\$\(\s*'([^']+)'\s*\)/g)].map(m => m[1]),
  ...[...app.matchAll(/getElementById\(\s*['"]([^'"]+)['"]\s*\)/g)].map(m => m[1]),
]);
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const missing = [...refs].filter(r => !ids.has(r) && !dynamic.has(r));
missing.length ? fail('HTML에 없는 id 참조: ' + missing.join(', ')) : ok(`DOM id 참조 ${refs.size}개 모두 존재`);

// 4) 외부 호스트 의존 스크립트가 남아 있지 않은지
/src=["']\/_aistudio/.test(html) ? fail('호스트 전용 외부 스크립트 남음') : ok('외부 호스트 의존 없음');


// 5) 출력 파일명 리터럴 금지: 파일명은 OUT(stem, ext) 로만 만듭니다.
//    (빌더가 문자열 리터럴의 파일명을 '필요한 프로젝트 파일'로 오인하지 않도록)
const literalName = /['`][^'`\s<>]*\.(?:html|xlsx|dxf|png|svg|xml)['`]/g;
const lits = html.match(literalName) || [];
lits.length ? fail('파일명 리터럴 발견 (OUT(stem, ext) 사용): ' + lits.slice(0, 5).join(', ')) : ok('파일명 리터럴 없음');

if (failed) { console.error(`\n${failed}개 항목 실패`); process.exit(1); }
console.log('\n모든 점검 통과');
