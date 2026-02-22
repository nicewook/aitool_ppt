마크다운 파일을 읽고, 내용을 이해해서 발표 슬라이드 HTML을 직접 설계·생성합니다.

**입력**: $ARGUMENTS  (예: `decks/man.md` 또는 `decks/man.md --deck myname`)

## 작업 순서

### 1. 인자 파싱
- 첫 번째 인자 = 마크다운 파일 경로
- `--deck <name>` 있으면 그 이름 사용, 없으면 파일명(확장자 제거)을 덱 이름으로 사용

### 2. 파일 읽기
- 지정된 마크다운 파일을 읽는다
- `css/default/slide.css`도 읽어서 사용 가능한 클래스 파악

### 3. 내용 분석 및 슬라이드 설계
마크다운의 `#`, `##` 헤딩 기준으로 슬라이드를 나누되, **단순 변환이 아닌 발표용 설계**를 한다.

**레이아웃 선택 기준**:
- `# 제목` (첫 슬라이드) → `layout-center` + `bg-accent-dot`
- 항목 비교/대조 (A vs B, 두 가지 관점) → `layout-two-column`
- 텍스트 + 이미지/코드 → `layout-split`
- 일반 내용 → `layout-default`

**컴포넌트 활용 기준**:
- 핵심 메시지, 인용구, 명언 → `<div class="callout">`
- 강조할 키워드 → `<span class="highlight">` 또는 `<span class="highlight-accent">`
- 카테고리, 태그, 짧은 라벨 → `<span class="badge">`, `<span class="badge-accent">`, `<span class="badge-success">`
- 그룹화된 정보 → `<div class="card">` 또는 `<div class="card-primary">`
- 슬라이드 섹션 맥락 표시 → `<p class="slide-section-label">`
- 순서 있는 핵심 단계 → `<ul class="list-numbered">`
- 일반 목록 → `<ul class="list-styled">`

**설계 원칙**:
- 슬라이드 하나당 하나의 핵심 메시지
- 텍스트만 나열하지 않고 시각적 계층 구조를 만든다
- 마크다운의 `**굵게**`는 `<strong>` 또는 `<span class="highlight">`로 맥락에 따라 선택
- 슬라이드가 너무 많은 내용을 담지 않도록 필요하면 분할

### 4. HTML 파일 생성

`slides/<deck>/` 폴더를 만들고, 슬라이드마다 파일 생성:
- 파일명: `slide-01-slug.html`, `slide-02-slug.html`, ...
- slug: 제목을 소문자 kebab-case로 (한글 그대로 사용 가능)
- 각 파일은 `<section class="slide layout-*">` 루트 하나만 포함

**파일 구조 예시**:
```html
<section class="slide layout-center">
  <div class="bg-accent-dot"></div>
  <p class="slide-section-label">섹션 이름</p>
  <h1 class="slide-title">제목</h1>
  <p class="slide-subtitle">부제목</p>
</section>
```

```html
<section class="slide layout-default">
  <div>
    <p class="slide-section-label">섹션</p>
    <h2>슬라이드 제목</h2>
  </div>
  <ul class="list-styled">
    <li><strong>키워드</strong> — 설명</li>
  </ul>
</section>
```

```html
<section class="slide layout-two-column">
  <div class="col">
    <h2>왼쪽 제목</h2>
    <div class="card">...</div>
  </div>
  <div class="col">
    <div class="card card-primary">...</div>
  </div>
</section>
```

### 5. 빌드 실행

모든 파일 생성 후:
```
node build.js --deck <deck-name>
```

### 6. 완료 안내

생성된 슬라이드 목록과 각 슬라이드에서 선택한 레이아웃 이유를 간략히 설명한다.
`dist/presentation.html`을 브라우저에서 열어 확인하라고 안내한다.
