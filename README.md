# Personal Life Archive

> 과거의 나를 기억하고, 현재의 나를 돌아보며, 미래의 나를 그려가는 공간.

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage) · Resend

---

## 1. 처음 설정하기

### 1-1. Supabase 프로젝트
1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만듭니다.
2. **SQL Editor**에서 아래 세 파일을 순서대로 붙여넣고 실행합니다.
   - `supabase/migrations/0001_schema.sql`: 테이블, 접근 정책(RLS), 저장소 버킷, 수정 이력, 편지 봉인 규칙
   - `supabase/migrations/0002_seed.sql`: Life Manual 초기 행동강령 8개, CV 학력 1줄
   - `supabase/migrations/0003_grants.sql`: 사이트가 표에 접근할 권한 (최근 Supabase 프로젝트는 자동으로 주지 않음)
3. **Authentication → Sign In / Providers → Email**에서 *Allow new users to sign up*을 **끕니다**.
   (주인 한 명만 쓰는 다이어리입니다.)
4. **Authentication → Users → Add user**로 내 이메일/비밀번호 계정을 만듭니다.
5. **주인 계정 등록**: SQL Editor에서 실행합니다.
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = '내-이메일@example.com';
   ```
   이 표에 등록된 계정만 글을 쓰고 비공개 페이지를 볼 수 있습니다.

### 1-2. 환경 변수
`.env.example`을 `.env.local`로 복사한 뒤 값을 채웁니다.

| 변수 | 필수 | 설명 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | 이메일 알림 시 | 서버의 예약 작업에서만 씁니다. `NEXT_PUBLIC_`을 붙이면 안 됩니다. |
| `NEXT_PUBLIC_SITE_URL` | ✅ | 배포 주소. 이메일 속 링크에 들어갑니다. |
| `RESEND_API_KEY`, `EMAIL_FROM` | 이메일 알림 시 | Resend에서 도메인 인증 후 발급 |
| `CRON_SECRET` | 이메일 알림 시 | 아무 긴 임의 문자열 |

### 1-3. 실행
```bash
npm install
npm run dev        # http://localhost:3000
```
오른쪽 위 **열쇠**를 눌러 로그인하면 각 페이지에 쓰기·고치기 버튼이 나타납니다.

### 1-4. 배포 (Vercel)
1. 저장소를 Vercel에 연결하고 위 환경 변수를 모두 넣습니다.
2. `vercel.json`의 Cron이 **매일 00:05 KST**(`5 15 * * *` UTC)에 `/api/cron/time-capsule`을 호출합니다.
   `CRON_SECRET`이 설정되어 있으면 Vercel이 자동으로 `Authorization: Bearer …` 헤더를 붙입니다.
   - 시간대를 바꾸면(관리 → 시간대) cron 시각도 그에 맞게 고쳐 주세요.
   - 다른 호스팅이라면 아무 스케줄러에서 같은 주소를 같은 헤더로 호출하면 됩니다.

---

## 2. 무엇이 어디에 있나

| 페이지 | 주소 | 기본 공개 |
|---|---|---|
| Home (다이어리 표지/목차) | `/` | 공개 |
| Life Compass | `/compass` (지나온 생각들: `/compass/history`) | 비공개 |
| Life Manual | `/manual?c=studying` (카테고리 관리: `/manual/categories`) | 비공개 |
| My CV | `/cv`, 프로젝트 상세 `/cv/projects/[slug]` | 공개 |
| Recovery Corner | `/recovery` | – |
| Nostalgia | `/recovery/nostalgia`, 앨범 `/recovery/nostalgia/album` | 비공개 |
| Time Capsule | `/recovery/time-capsule` | 항상 비공개 |
| 관리 | `/admin` (수정 이력 `/admin/history`, 백업 `/api/export`) | 로그인 필요 |

- **공개 범위**: 관리 화면에서 페이지 단위로 켜고 끕니다. 각 글에도 `페이지 설정 따름 / 비공개 / 공개`가 있습니다.
  이 규칙은 화면이 아니라 **데이터베이스 정책(RLS)**으로 적용되므로, URL을 직접 치거나 API를 호출해도 비공개 글은 내려오지 않습니다.
- **수정 이력**: Compass, Manual, CV, 프로젝트, 추억, 설정의 모든 작성·수정·삭제가 DB 트리거로 `content_revisions`에 쌓입니다.
  편지는 봉인 원칙을 지키려고 이력에 **복사하지 않습니다**.
- **사진/영상**: 브라우저에서 Supabase Storage로 바로 올라갑니다 (기본 파일당 50MB).
  - `public-media`: CV PDF, 프로젝트 이미지 (주소를 알면 누구나 볼 수 있음)
  - `private-media`: 추억 사진 (글이 공개일 때만 남이 볼 수 있음, 짧은 기한의 서명 URL로 표시)
  - `letters`: 편지 사진 (개봉일 전에는 주인도 볼 수 없음)

## 3. Time Capsule의 봉인 방식

- 봉인은 DB 함수 `seal_letter()`로만 됩니다. 제목·본문·미래 개봉일을 검사한 뒤 상태를 `sealed`로 바꿉니다.
- 봉인 후에는
  - 본문(`letter_contents`)과 사진은 `open_at <= now()`가 될 때까지 **RLS가 주인에게도 내주지 않습니다**.
  - 제목·작성일·개봉일만 보입니다.
  - 수정은 RLS가 막고, 개봉일·제목 변경은 트리거가 막습니다 (service role 키로도 바꿀 수 없음).
- 개봉 시각은 **선택한 날짜의 0시(사이트 시간대 기준)**이며, 절대 시각(`timestamptz`)으로 저장됩니다.
- 이메일:
  - 예약 작업이 `claim_due_letter_notifications()`로 편지를 원자적으로 잡습니다 (행 잠금 + 15분 잠금 표시). 그래서 작업이 겹쳐 돌아도 두 번 보내지 않습니다.
  - Resend에도 `Idempotency-Key`를 보냅니다.
  - 실패하면 오류를 기록하고 다음 실행 때 다시 시도합니다 (최대 5번, 이후 `failed`로 표시되고 편지함에 오류가 보입니다).
  - 편지 전문 포함은 편지마다 고르는 선택 사항입니다.
- 관리 화면의 **지금 알림 작업 실행**으로 바로 돌려볼 수 있습니다.

## 4. 동작하는 것 / 연동이 필요한 것

| 기능 | 상태 |
|---|---|
| 페이지 이동, 로그인, 공개 범위, 모든 글 쓰기·고치기·지우기, 수정 이력, JSON 백업 | Supabase만 연결하면 동작 |
| 추억 뽑기(같은 추억 연속 방지, 카테고리별, 책갈피만), 앨범 | 동작 |
| 편지 임시 저장, 봉인(애니메이션), 개봉일 잠금, 개봉 애니메이션, 4개 편지함 | 동작 |
| 개봉일 이메일 | `RESEND_API_KEY`, `EMAIL_FROM`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, 배포된 cron이 **모두** 있어야 발송됩니다. 하나라도 없으면 화면에 “미연동”과 빠진 항목이 표시되고, 성공했다고 표시하지 않습니다. |

## 5. 알아둘 점
- 개봉일 전에 봉인된 편지를 지우면 DB 행은 사라집니다. 하지만 동봉한 사진 파일은 (목록조차 볼 수 없게 잠겨 있어) Storage에 남고, 누구도 읽을 수 없는 상태가 됩니다. 정리하려면 Supabase 대시보드 → Storage → `letters`에서 지우면 됩니다.
- JSON 백업에는 개봉 전 편지의 본문이 빠지고, 사진·영상은 경로 목록만 들어갑니다. 완전한 백업은 Supabase의 DB 백업과 Storage를 함께 쓰세요.
- CV 내용, 프로젝트, 추억, Life Compass 글은 비어 있는 상태로 시작합니다. 확인되지 않은 내용은 임의로 넣지 않았습니다.
- 사이트 이름·소개 문구·시간대는 관리 화면에서 바꿉니다.
