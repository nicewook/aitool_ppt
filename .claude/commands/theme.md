사용자가 자연어로 설명한 테마를 기반으로 CSS 파일을 생성합니다.

**테마 설명**: $ARGUMENTS

## 작업 순서

1. **테마 이름 도출**: 설명에서 kebab-case 폴더명을 만드세요.
   - "다크한 보라색 테마" → `dark-purple`
   - "따뜻한 느낌의 오렌지 강조" → `warm-orange`
   - "미니멀 그린" → `minimal-green`

2. **기준 파일 읽기**: `css/default/theme.css`를 읽어 모든 CSS 변수 목록을 파악하세요.

3. **테마 폴더 생성**: `css/<theme-name>/theme.css`를 생성하세요.
   - `:root` 블록에 default/theme.css의 **모든 변수를 빠짐없이** 포함해야 합니다
   - 변수를 누락하면 CSS가 빈 값으로 폴백되어 레이아웃이 깨집니다
   - 폰트 크기, 여백, 슬라이드 치수는 특별한 이유 없이 변경하지 마세요
   - Global Reset 블록(`*, *::before, *::after` 및 `html, body`)도 포함하고, `html, body`의 `background` 값은 테마에 맞게 조정하세요

4. **컴포넌트 오버라이드 여부 판단**:
   - 색상 변수만으로 표현 가능한 테마 → `slide.css` 불필요
   - 카드에 그라디언트, 특수 테두리, 독특한 불릿 스타일 등이 필요한 테마 → `css/<theme-name>/slide.css`에 변경된 부분만 작성
   - `presenter.css`는 네비게이션 컨트롤 색상을 바꿔야 할 때만 생성

5. **빌드 안내**: 완료 후 다음 명령어를 안내하세요:
   ```
   node build.js --theme <theme-name>
   ```

## CSS 변수 참조 (반드시 모두 포함)

**Typography**: `--font-heading`, `--font-body`, `--font-mono`, `--font-size-*` (7개), `--font-weight-*` (3개), `--line-height-*` (3개)

**Colors**:
- Primary: `--color-primary`, `--color-primary-light`, `--color-primary-dark`
- Secondary: `--color-secondary`, `--color-secondary-light`
- Accent: `--color-accent`, `--color-accent-light`
- Semantic: `--color-success`, `--color-success-light`, `--color-warning`, `--color-warning-light`, `--color-error`, `--color-error-light`
- Background: `--color-bg`, `--color-bg-alt`, `--color-bg-dark`
- Text: `--color-text`, `--color-text-muted`, `--color-text-light`, `--color-text-inverse`
- Border: `--color-border`, `--color-border-strong`

**Dimensions**: `--slide-width`, `--slide-height`, `--slide-aspect-ratio`

**Spacing**: `--slide-padding-x`, `--slide-padding-y`, `--spacing-xs` ~ `--spacing-2xl` (6개)

**Effects**: `--border-radius-sm`, `--border-radius`, `--border-radius-lg`, `--border-radius-full`, `--shadow-sm`, `--shadow-card`, `--shadow-elevated`, `--transition-speed`, `--transition-ease`

## 다크 테마 가이드라인

- `--color-bg` → 어두운 색상 (예: `#0f0f1a`)
- `--color-bg-alt` → 약간 밝은 어두운 색상 (예: `#1a1a2e`)
- `--color-text` → 밝은 색상 (예: `#e2e8f0`)
- `--color-text-muted` → 중간 밝기 (예: `#94a3b8`)
- `--color-border` → 어두운 테두리 (예: `rgba(255,255,255,0.1)`)
- `html, body` background → 슬라이드 외부 뷰포트 색상, 슬라이드와 보색 계열로

## 밝은 테마 가이드라인

- `--color-bg` → `#ffffff` 또는 밝은 크림 계열 유지
- Primary/Secondary/Accent 색상을 테마 분위기에 맞게 교체
- `html, body` background → `#1a1a2e` 또는 테마와 어울리는 어두운 색상
