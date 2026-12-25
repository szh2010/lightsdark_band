export type Side = 'autumn' | 'ocean'

export interface Show {
  id: Side
  event: string
  title: string
  year: string
  intro?: string
  stage?: string
  endingTrack?: { title: string; artist: string; cover: string; url: string }
  credits?: { role: string; name: string }[]
  thanks?: { label: string; names: string[] }[]
  photos?: { url: string; caption?: string }[]
  video?: string
  audio?: string
  story?: string
  watchUrl?: string
}

// 演出照片、音视频、外链和手记在 public/content/media.json 填写，详见 README.md。
export const shows: Record<Side, Show> = {
  autumn: {
    id: 'autumn',
    event: '国际文化节',
    title: "Don't Look Back in Anger",
    year: '2026',
    intro: '跟着枫叶和橙片翻开这一页，副歌和我们一起唱吧。',
    stage: 'stages/autumn/index.html',
    credits: [
      { role: '主唱 / 原声吉他', name: '陆彦铭' },
      { role: '节奏吉他', name: '朱渊睿' },
      { role: '主音吉他', name: '殷正彤' },
      { role: '贝斯', name: '温哲萱' },
      { role: '键盘', name: '乔熙城' },
      { role: '鼓手', name: '何洋' },
      { role: '背景', name: '宋子恒' },
    ],
    thanks: [
      {
        label: '特别感谢',
        names: [
          '陈彦卿',
          '陈乐阳',
          '梁辛灏',
          '吴雨桐',
          '高稷',
          '赖俊霖',
          '唐文葎',
          '霍雨阳',
          '张轶维',
          '张靖萱',
          '陆暄妍',
          '孟士翔',
          '王紫妃',
          '卞瑾文',
          '陈伽林',
          '杨尊祺',
          'DIR',
          '梁西北老师',
          '季尧吉老师',
          '李梦缘老师',
          '王敏宁老师',
          '吕敏老师',
          '訾化玥老师',
          '周敏老师',
          '吴艳老师',
          '褚矗老师',
          '徐勇老师',
          '吴子昊老师',
          '吉莉老师',
          '赵毅老师',
          '濮晓粹老师',
          '以及所有为此节目付出心血的老师和工作人员',
        ],
      },
    ],
  },
  ocean: {
    id: 'ocean',
    event: '新年音乐会',
    title: 'Reach Out',
    year: '2026',
    intro: '从晴昼到星夜，伴着海浪，送你一首新年的歌。',
    stage: 'stages/ocean/index.html',
    endingTrack: {
      title: 'December Fantasy',
      artist: '陆暄妍（uc海）',
      cover: '/stages/ocean/december-fantasy.jpg',
      url: 'https://y.music.163.com/m/song?id=3677630401&fx-wxqd=&playerUIModeId=11537036&ts-wakeup-reversal=&app_version=9.6.43&fx-wechatnew=t1&fx-wordtest=&fx-listentest=t3&dlt=0846&uct2=6N3fOgfaUm3IygSIzIwWRQ%3D%3D&PlayerStyles_SynchronousSharing=&H5_DownloadVIPGift=&ts-wakeup=t1',
    },
    credits: [
      { role: '背景 / 灯光', name: '宋子恒' },
      { role: '主唱', name: '陆彦铭' },
      { role: '和声 / 化妆', name: '张轶维' },
      { role: '主音吉他', name: '朱渊睿' },
      { role: '节奏吉他', name: '殷正彤' },
      { role: '贝斯', name: '温哲萱' },
      { role: '键盘', name: '乔熙城' },
      { role: '鼓手', name: '何洋' },
    ],
    thanks: [
      {
        label: '特别感谢',
        names: [
          '高稷',
          '赖俊霖',
          '唐文葎',
          '陈伽林',
          '逄芮桐',
          '霍雨阳',
          '张靖萱',
          '陆暄妍',
          '孟士翔',
          '吴奕凡',
          '张嘉倪',
          '杨尊祺',
          '沈彦然',
          '王若涵',
          '潘薇羽',
          '陆嵘融',
          '濮晓斌',
          '夏嘉雯',
          '李知远',
          '崔宸睿',
          'DIR',
          '范珞伽妈妈',
          '沈天禹',
          '梁西北老师',
          '季尧吉老师',
          '陈一仙老师',
          '陆音超老师',
          '李梦缘老师',
          '訾化玥老师',
          '周敏老师',
          '褚矗老师',
          '徐勇老师',
          '吴子昊老师',
          '吉莉老师',
          '赵毅老师',
          '濮晓粹老师',
          '朱佳毅老师',
          '余倩雯老师',
          '糖豆导演老师',
        ],
      },
    ],
  },
}
