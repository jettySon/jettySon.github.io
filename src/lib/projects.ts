import { url } from './posts'

export interface ProjectLink {
  label: string
  href: string
}

export const starArchive = {
  name: '별도서관',
  startedAt: '2026-12-08',
  shortcut: '별도서관',
  preparing: true,
  icon: 'book' as const,
  previewAlt: '별도서관의 별자리 책',
  preview: url('images/archive-preview.webp'),
  summary: '출생 시점의 천체 위치와 타로 카드를 바탕으로 운세를 해석하는 웹 서비스입니다. 현재는 하늘 지도만 공개합니다.',
  stack: ['React', 'TypeScript', 'Three.js', 'Java 21', 'Spring Boot', 'MySQL'],
  primaryLink: { label: '하늘 지도 열기', href: url('lab/') },
  links: [
    { label: '프런트엔드 코드', href: 'https://github.com/jettySon/the_star_archive_front' },
    { label: 'API 코드', href: 'https://github.com/jettySon/the_star_archive_api' },
  ],
}

// 공개 여부와 관계없이 프로젝트의 첫 커밋 날짜(YYYY-MM-DD) 기준으로 최신순 정렬
export const projects = [
  {
    name: '리모리 (Remory)',
    startedAt: '2026-11-11',
    shortcut: '리모리',
    preparing: false,
    icon: 'cards' as const,
    previewAlt: '리모리 오늘의 복습 화면',
    preview: url('images/remory.webp'),
    summary: '단어와 개념을 암기 카드로 학습하는 앱입니다. 기억한 정도를 4단계로 평가하면 카드별로 다음 복습일을 자동으로 정합니다.',
    stack: ['React', 'TypeScript', 'Java 21', 'Spring Boot', 'MySQL', 'Android WebView'],
    primaryLink: { label: '리모리 열기', href: 'https://remory.kr/' },
    links: [
      { label: '웹 코드', href: 'https://github.com/jettySon/remory_front' },
      { label: 'Android 코드', href: 'https://github.com/jettySon/remory_app' },
      { label: '백엔드 코드', href: 'https://github.com/jettySon/remory_backend' },
    ],
  },
  {
    name: '지구가 16개라면',
    startedAt: '2026-11-04',
    shortcut: '지구가 16개라면',
    preparing: false,
    icon: 'planet' as const,
    previewAlt: '지구 주위에 MBTI 유형을 배치한 세계 탐색 화면',
    preview: url('images/worlds.webp'),
    summary: 'GPT로 생성한 MBTI별 시나리오를 읽고, 두 유형이 정전에 어떻게 대처하는지 비교하는 웹 콘텐츠입니다.',
    motivation: '릴스에서 INFP만 사는 세상을 보고, 제 MBTI로만 이루어진 세상도 궁금해 만들었습니다.',
    stack: ['JavaScript', 'SVG', 'Vite', 'Cloudflare Workers'],
    primaryLink: { label: '체험하기', href: 'https://mbti-world.sonjetty.workers.dev/' },
    links: [],
  },
  starArchive,
].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
