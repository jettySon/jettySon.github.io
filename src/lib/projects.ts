import { locale, url } from './i18n'

export const starArchiveUrl = 'https://mystararchive.com/'

export interface ProjectLink {
  label: string
  href: string
}

export function getProjects(lang?: string) {
  const { t } = locale(lang)
  const starArchive = {
    story: 'star-archive-design',
    name: t('별도서관', 'My Star Archive'),
    startedAt: '2026-12-08',
    shortcut: t('별도서관', 'My Star Archive'),
    icon: 'book' as const,
    previewAlt: t('손 위에 초승달 타로 카드가 떠 있는 별도서관 오늘의 운세 화면', 'The daily reading screen in My Star Archive, with a crescent moon tarot card floating above a hand'),
    preview: url('images/archive-preview.webp'),
    summary: t(
      '태어난 순간의 별자리와 직접 뽑은 타로 카드로 오늘의 운세, 신년 운세, 종합 운세를 볼 수 있습니다. 고민을 적고 카드 세 장을 뽑으면 편지로 답장을 받습니다.',
      'Explore daily, yearly and in-depth readings based on your birth chart and the tarot cards you draw. You can also write a question and draw three cards to receive a letter in reply.',
    ),
    stack: ['React', 'TypeScript', 'Three.js', 'Node.js', 'Java 21', 'Spring Boot', 'MySQL'],
    primaryLink: { label: t('별도서관 열기', 'Open My Star Archive'), href: starArchiveUrl },
    links: [
      { label: t('프런트엔드 코드', 'Frontend'), href: 'https://github.com/jettySon/the_star_archive_front' },
      { label: t('API 코드', 'API'), href: 'https://github.com/jettySon/the_star_archive_api' },
    ],
  }

  // 프로젝트의 첫 커밋 날짜(YYYY-MM-DD) 기준으로 최신순 정렬
  return [
    {
      name: 'CompareBySize',
      story: 'nextjs-vercel-ts2307',
      startedAt: '2026-12-23',
      shortcut: 'CompareBySize',
      icon: 'tv' as const,
      previewAlt: t('65인치와 75인치 TV를 겹쳐 놓은 비교 화면', 'A 65-inch TV overlaid on a 75-inch TV'),
      preview: url('images/comparebysize.webp'),
      summary: t(
        'TV 화면을 겹치거나 나란히 놓고 크기 차이를 비교할 수 있습니다. 거실 사진에 TV를 배치해 보고 비교 결과를 링크로 공유할 수 있습니다.',
        'Compare TV sizes side by side or overlay the screens. Try each size in a photo of your living room and share the comparison with a link.',
      ),
      stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'SVG'],
      primaryLink: { label: t('TV 크기 비교하기', 'Compare TV sizes'), href: 'https://comparebysize.com/' },
      links: [
        { label: t('웹 코드', 'Web'), href: 'https://github.com/jettySon/comparebysize' },
      ],
    },
    {
      name: t('리모리 (Remory)', 'Remory'),
      story: 'remory-start',
      startedAt: '2026-11-11',
      shortcut: t('리모리', 'Remory'),
      icon: 'cards' as const,
      previewAlt: t('리모리 오늘의 복습 화면', 'Today’s review in Remory'),
      preview: url('images/remory.webp'),
      summary: t(
        '단어와 개념을 암기 카드로 학습하는 서비스입니다. 기억한 정도를 4단계로 평가하면 카드별로 다음 복습일을 자동으로 정합니다. 웹사이트는 공개했고, 모바일 앱은 아직 테스트 단계입니다. 안드로이드 앱부터 출시할 예정입니다.',
        'Study words and concepts with flashcards. Rate your recall on a four-point scale and Remory schedules each card’s next review. The website is live. The mobile app is still in testing, with Android planned for the first release.',
      ),
      stack: ['React', 'TypeScript', 'Java 21', 'Spring Boot', 'MySQL', 'Android WebView'],
      primaryLink: { label: t('리모리 열기', 'Open Remory'), href: 'https://remory.kr/' },
      links: [
        { label: t('웹 코드', 'Web'), href: 'https://github.com/jettySon/remory_front' },
        { label: t('Android 코드', 'Android'), href: 'https://github.com/jettySon/remory_app' },
        { label: t('백엔드 코드', 'Backend'), href: 'https://github.com/jettySon/remory_backend' },
      ],
    },
    {
      name: t('지구가 16개라면', 'What If There Were 16 Earths?'),
      story: 'mbti-world',
      startedAt: '2026-11-04',
      shortcut: t('지구가 16개라면', '16 Earths'),
      icon: 'planet' as const,
      previewAlt: t('윙크하는 지구와 저마다 다른 표정의 행성 네 개', 'A winking Earth surrounded by four planets with different expressions'),
      preview: url('images/worlds.webp'),
      summary: t('GPT로 만든 MBTI 유형별 이야기를 읽고, 같은 상황에서 두 유형이 어떻게 반응하는지 비교해 볼 수 있습니다.', 'Read GPT-generated stories for each MBTI type and compare how two types react to the same situation.'),
      motivation: t('릴스에서 INFP만 사는 세상을 보고, 제 MBTI로만 이루어진 세상도 궁금해 만들었습니다.', 'A Reel about a world of INFPs made me wonder what a world full of people like me would look like.'),
      stack: ['JavaScript', 'SVG', 'Vite', 'Cloudflare Workers'],
      primaryLink: { label: t('체험하기', 'Explore'), href: 'https://mbti-world.sonjetty.workers.dev/' },
      links: [],
    },
    starArchive,
  ].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}
