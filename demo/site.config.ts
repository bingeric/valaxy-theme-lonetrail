import { defineSiteConfig } from 'valaxy'

export default defineSiteConfig({
  url: 'https://lonetrail.example.com/',
  lang: 'zh-CN',
  title: 'LONE TRAIL ARCHIVE',
  subtitle: '循此苦旅，以达星辰 // AD ASTRA',
  description: '基于《明日方舟：孤星》视觉体系与 NASA-punk 复古未来主义打造的 Valaxy 主题演示站。',
  author: {
    name: 'KIRSTEN // OBSERVER',
    avatar: '/avatar-orbital.svg',
    intro: '平面秩序、复古航天界面与前端工程观测者。记录从瑞士网格到轨道遥测终端的设计实践。',
  },
  social: [
    {
      name: 'GitHub',
      link: 'https://github.com/YunYouJun/valaxy',
      icon: 'i-ri-github-line',
    },
    {
      name: 'Valaxy',
      link: 'https://valaxy.site',
      icon: 'i-ri-compass-3-line',
    },
  ],
  comment: {
    enable: false,
  },
})
