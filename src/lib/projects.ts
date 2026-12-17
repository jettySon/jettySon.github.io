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
  summary: '태어난 날과 오늘의 밤하늘을 비교해요. 지금은 하늘 지도만 체험할 수 있어요.',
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
    summary: '암기 카드를 만들고 기억한 정도에 맞춰 복습 일정을 잡아보세요.',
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
    summary: '모두가 같은 MBTI라면? 16개 세계를 여행하고 두 세계를 비교해 보세요.',
    primaryLink: { label: '체험하기', href: 'https://mbti-world.sonjetty.workers.dev/' },
    links: [],
  },
  starArchive,
].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
