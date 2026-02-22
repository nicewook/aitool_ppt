const fs = require('fs');
const path = require('path');

// ============================================
// 설정
// ============================================

const JS_FILE = 'js/presenter.js';
const TEMPLATE_FILE = 'template/shell.html';
const OUTPUT_DIR = 'dist';
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'presentation.html');

// CLI 인자 파싱
const args = process.argv.slice(2);

const themeIndex = args.indexOf('--theme');
const themeName = themeIndex !== -1 && args[themeIndex + 1] ? args[themeIndex + 1] : 'default';

const deckIndex = args.indexOf('--deck');
const deckName = deckIndex !== -1 && args[deckIndex + 1] ? args[deckIndex + 1] : 'default';

const SLIDE_DIR = path.join('slides', deckName);
const THEME_DIR = path.join('css', themeName);
const DEFAULT_DIR = path.join('css', 'default');
const CSS_FILE_NAMES = ['theme.css', 'slide.css', 'presenter.css'];

// 테마 폴더 검증
if (!fs.existsSync(THEME_DIR)) {
  const themes = fs.readdirSync('css').filter(d =>
    fs.statSync(path.join('css', d)).isDirectory()
  );
  console.error(`Error: Theme "${themeName}" not found at ${THEME_DIR}/`);
  console.log('Available themes:', themes.join(', '));
  process.exit(1);
}

// 파일별 fallback 해소
const CSS_FILES = CSS_FILE_NAMES.map(file => {
  const themed = path.join(THEME_DIR, file);
  const fallback = path.join(DEFAULT_DIR, file);
  if (fs.existsSync(themed)) {
    return themed;
  }
  return fallback;
});

// ============================================
// 빌드
// ============================================

console.log(`Building presentation (deck: ${deckName}, theme: ${themeName})...\n`);

// 1. 셸 템플릿 읽기
if (!fs.existsSync(TEMPLATE_FILE)) {
  console.error(`Error: ${TEMPLATE_FILE} not found.`);
  process.exit(1);
}
let shell = fs.readFileSync(TEMPLATE_FILE, 'utf-8');

// 2. CSS 읽기 및 인라인화
const css = CSS_FILES.map(f => {
  if (!fs.existsSync(f)) {
    console.warn(`Warning: ${f} not found, skipping.`);
    return '';
  }
  return `/* === ${f} === */\n${fs.readFileSync(f, 'utf-8')}`;
}).join('\n\n');

// 3. JS 읽기
if (!fs.existsSync(JS_FILE)) {
  console.error(`Error: ${JS_FILE} not found.`);
  process.exit(1);
}
const js = fs.readFileSync(JS_FILE, 'utf-8');

// 4. 슬라이드 파일 읽기 (알파벳 순 정렬)
if (!fs.existsSync(SLIDE_DIR)) {
  const decks = fs.existsSync('slides')
    ? fs.readdirSync('slides').filter(d => fs.statSync(path.join('slides', d)).isDirectory())
    : [];
  console.error(`Error: Deck "${deckName}" not found at ${SLIDE_DIR}/`);
  if (decks.length > 0) {
    console.log('Available decks:', decks.join(', '));
  }
  process.exit(1);
}

const slideFiles = fs.readdirSync(SLIDE_DIR)
  .filter(f => f.startsWith('slide-') && f.endsWith('.html'))
  .sort();

if (slideFiles.length === 0) {
  console.error(`Error: No slide files found in ${SLIDE_DIR}/.`);
  process.exit(1);
}

console.log(`Found ${slideFiles.length} slide(s):`);

const slidesHtml = slideFiles.map((file, index) => {
  const slideNum = index + 1;
  let content = fs.readFileSync(path.join(SLIDE_DIR, file), 'utf-8').trim();

  // data-slide 속성 삽입/덮어쓰기
  content = content.replace(
    /(<section\b[^>]*?)(\s+data-slide="[^"]*")?(\s*>)/,
    `$1 data-slide="${slideNum}"$3`
  );

  console.log(`  [${slideNum}] ${file}`);
  return `<!-- ${file} -->\n${content}`;
}).join('\n\n');

// 5. 셸에 주입
shell = shell.replace('<!-- STYLES -->', `<style>\n${css}\n</style>`);
shell = shell.replace('<!-- SLIDES -->', slidesHtml);
shell = shell.replace('<!-- SCRIPTS -->', `<script>\n${js}\n</script>`);

// 6. 출력 파일 저장
fs.mkdirSync(OUTPUT_DIR, { recursive: true });
fs.writeFileSync(OUTPUT_FILE, shell, 'utf-8');

console.log(`\nDone! -> ${OUTPUT_FILE}`);
console.log(`Total: ${slideFiles.length} slides`);
