import { url } from './posts'

export interface ProjectLink {
  label: string
  href: string
}

export const starArchive = {
  name: '별도서관',
  summary: '태어난 날과 오늘의 밤하늘을 비교하는 인터랙티브 프로젝트입니다.',
  primaryLink: { label: '하늘 지도 실험 보기', href: url('lab/') },
  links: [
    { label: '프런트엔드 코드', href: 'https://github.com/jettySon/the_star_archive_front' },
    { label: 'API 코드', href: 'https://github.com/jettySon/the_star_archive_api' },
  ],
}

export const projects = [
  starArchive,
  {
    name: '리모리 (Remory)',
    summary: '학습 내용을 카드로 정리하고, 복습 일정에 맞춰 다시 공부하는 앱입니다.',
    primaryLink: { label: '리모리 웹사이트 열기', href: 'https://remory.kr/' },
    links: [
      { label: '웹 코드', href: 'https://github.com/jettySon/remory_front' },
      { label: 'Android 코드', href: 'https://github.com/jettySon/remory_app' },
      { label: '백엔드 코드', href: 'https://github.com/jettySon/remory_backend' },
    ],
  },
  {
    name: '지구가 16개라면',
    summary: '16가지 MBTI 평행세계를 여행하고 같은 상황에서의 반응을 비교하는 가상 여행서입니다.',
    primaryLink: { label: '체험 사이트 열기', href: 'https://mbti-world.sonjetty.workers.dev/' },
    links: [],
  },
]
