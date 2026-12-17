import { url } from './posts'

export interface ProjectLink {
  label: string
  href: string
}

export const starArchive = {
  name: '별도서관',
  shortcut: '별도서관',
  preparing: true,
  icon: url('images/book.webp'),
  preview: url('images/galaxy.webp'),
  summary: '태어난 날과 오늘의 밤하늘을 비교하는 프로젝트예요. 하늘 지도를 먼저 체험해 보세요.',
  primaryLink: { label: '실험실 미리보기', href: url('lab/') },
  links: [
    { label: '프런트엔드 코드', href: 'https://github.com/jettySon/the_star_archive_front' },
    { label: 'API 코드', href: 'https://github.com/jettySon/the_star_archive_api' },
  ],
}

export const projects = [
  starArchive,
  {
    name: '리모리 (Remory)',
    shortcut: '리모리',
    preparing: false,
    icon: url('images/remory.png'),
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
    shortcut: '지구가 16개라면',
    preparing: false,
    icon: url('images/worlds.png'),
    preview: url('images/worlds.webp'),
    summary: '모두가 같은 MBTI라면? 16개 세계를 여행하고 두 세계를 비교해 보세요.',
    primaryLink: { label: '체험하기', href: 'https://mbti-world.sonjetty.workers.dev/' },
    links: [],
  },
]
