#!/usr/bin/env node
'use strict';

/**
 * md2slides.js — Markdown → 슬라이드 HTML 변환기
 *
 * 사용법:
 *   node md2slides.js input.md               # → slides/<파일명>/
 *   node md2slides.js input.md --deck myname # → slides/myname/
 */

const fs = require('fs');
const path = require('path');

// ============================================
// CLI 인자 파싱
// ============================================

const args = process.argv.slice(2);
if (args.length === 0 || args[0].startsWith('--')) {
  console.error('Usage: node md2slides.js <input.md> [--deck <name>]');
  process.exit(1);
}

const inputFile = args[0];
if (!fs.existsSync(inputFile)) {
  console.error(`Error: File not found: ${inputFile}`);
  process.exit(1);
}

const deckIndex = args.indexOf('--deck');
const deckName = deckIndex !== -1 && args[deckIndex + 1]
  ? args[deckIndex + 1]
  : path.basename(inputFile, path.extname(inputFile));

const outputDir = path.join('slides', deckName);

// ============================================
// Markdown 파싱 유틸리티
// ============================================

/** 인라인 마크다운(굵게, 기울임, 코드, 이미지)을 HTML로 변환 */
function parseInline(text) {
  return text
    // 이미지: ![alt](src)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">')
    // 굵게: **text**
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // 기울임: *text* (단독 *)
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // 인라인 코드: `code`
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

/**
 * 슬라이드 본문 블록(h2 이후 콘텐츠 줄 배열)을 HTML 문자열로 변환
 */
function parseBody(lines) {
  const result = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 빈 줄 건너뜀
    if (line.trim() === '') {
      i++;
      continue;
    }

    // 코드 블록: ```...```
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // 닫는 ```
      const langAttr = lang ? ` class="language-${lang}"` : '';
      result.push(
        `<div class="code-block"><pre><code${langAttr}>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`
      );
      continue;
    }

    // 인용 블록: > text
    if (line.startsWith('> ')) {
      result.push(`<div class="callout">${parseInline(line.slice(2))}</div>`);
      i++;
      continue;
    }

    // ### 소제목
    if (line.startsWith('### ')) {
      result.push(`<h3>${parseInline(line.slice(4))}</h3>`);
      i++;
      continue;
    }

    // 순서 없는 목록: - 항목
    if (line.match(/^[-*] /)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        items.push(`<li>${parseInline(lines[i].slice(2))}</li>`);
        i++;
      }
      result.push(`<ul class="list-styled">${items.join('')}</ul>`);
      continue;
    }

    // 순서 있는 목록: 1. 항목
    if (line.match(/^\d+\. /)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^\d+\. /)) {
        items.push(`<li>${parseInline(lines[i].replace(/^\d+\. /, ''))}</li>`);
        i++;
      }
      result.push(`<ul class="list-numbered">${items.join('')}</ul>`);
      continue;
    }

    // 일반 텍스트 → <p>
    result.push(`<p>${parseInline(line)}</p>`);
    i++;
  }

  return result.join('\n  ');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ============================================
// Markdown 분할: 슬라이드 단위로 쪼개기
// ============================================

function splitSlides(mdText) {
  const lines = mdText.split('\n');
  const slides = [];
  let current = null;

  for (const line of lines) {
    // # 대제목 → 첫 번째 슬라이드 시작
    if (line.startsWith('# ') && !line.startsWith('## ')) {
      if (current) slides.push(current);
      current = { type: 'title', title: line.slice(2).trim(), body: [] };
      continue;
    }

    // ## 제목 → 새 슬라이드 시작
    if (line.startsWith('## ')) {
      if (current) slides.push(current);
      current = { type: 'default', title: line.slice(3).trim(), body: [] };
      continue;
    }

    if (current) {
      current.body.push(line);
    }
  }

  if (current) slides.push(current);
  return slides;
}

// ============================================
// 슬라이드 → HTML 렌더링
// ============================================

function renderTitleSlide(slide) {
  const bodyLines = slide.body.filter(l => l.trim() !== '');
  let subtitleHtml = '';
  let restHtml = '';

  if (bodyLines.length > 0) {
    // 첫 번째 텍스트 줄 → subtitle
    subtitleHtml = `\n  <p class="slide-subtitle">${parseInline(bodyLines[0])}</p>`;
    const rest = parseBody(bodyLines.slice(1));
    if (rest.trim()) {
      restHtml = `\n  ${rest}`;
    }
  }

  return `<section class="slide layout-center">
  <h1 class="slide-title">${parseInline(slide.title)}</h1>${subtitleHtml}${restHtml}
</section>`;
}

function renderDefaultSlide(slide) {
  const bodyHtml = parseBody(slide.body);
  return `<section class="slide layout-default">
  <h2>${parseInline(slide.title)}</h2>
  ${bodyHtml}
</section>`;
}

function renderSlide(slide) {
  if (slide.type === 'title') {
    return renderTitleSlide(slide);
  }
  return renderDefaultSlide(slide);
}

// ============================================
// 파일명 생성
// ============================================

function toSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s가-힣]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 40)
    .replace(/-+$/, '');
}

function padNum(n) {
  return String(n).padStart(2, '0');
}

// ============================================
// 메인
// ============================================

const mdText = fs.readFileSync(inputFile, 'utf-8');
const slides = splitSlides(mdText);

if (slides.length === 0) {
  console.error('Error: No slides found. Use # or ## headings to define slides.');
  process.exit(1);
}

fs.mkdirSync(outputDir, { recursive: true });

console.log(`Converting "${inputFile}" → ${outputDir}/\n`);

slides.forEach((slide, index) => {
  const num = padNum(index + 1);
  const slug = toSlug(slide.title) || 'slide';
  const filename = `slide-${num}-${slug}.html`;
  const filepath = path.join(outputDir, filename);
  const html = renderSlide(slide);

  fs.writeFileSync(filepath, html + '\n', 'utf-8');
  console.log(`  [${num}] ${filename}`);
});

console.log(`\nDone! ${slides.length} slide(s) → ${outputDir}/`);
console.log(`Build: node build.js --deck ${deckName}`);
