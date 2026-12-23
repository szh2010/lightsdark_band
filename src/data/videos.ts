export interface VideoPageData {
  wechatChannel: {
    name: string
    description: string
    qrCodeUrl: string
  }
  neteaseChannel: {
    name: string
    description: string
    qrCodeUrl: string
  }
  downloads: {
    label: string
    links: {
      platform: string
      url: string
    }[]
  }[]
}

export const videoPageData: VideoPageData = {
  wechatChannel: {
    name: '暗夜星空乐队 Lightsdark Band',
    description: '关注微信视频号，观看暗夜星空乐队最新演出视频、排练花絮和原创音乐MV。定期更新演出预告与幕后故事。',
    qrCodeUrl: '/archive/wechat.webp',
  },
  neteaseChannel: {
    name: '暗夜星空乐队 Lightsdark Band',
    description: '在网易云音乐收听暗夜星空乐队原创及翻唱作品，收藏你喜欢的歌曲，与我们互动交流。',
    qrCodeUrl: '/archive/netease.webp',
  },
  downloads: [
    {
      label: '《Wake me up when September ends》闭幕式',
      links: [
        { platform: '123网盘', url: 'https://1813747553.share.123pan.cn/123pan/ZOalVv-vBSud' },
        { platform: '百度网盘', url: '' },
      ],
    },
    {
      label: '《回不去的夏天》个人风采大赛',
      links: [
        { platform: '123网盘', url: 'https://1813747553.share.123pan.cn/123pan/ZOalVv-vBSud' },
        { platform: '百度网盘', url: '' },
      ],
    },
    {
      label: '《想去海边》闭幕式',
      links: [
        { platform: '123网盘', url: 'https://1813747553.share.123pan.cn/123pan/ZOalVv-vBSud' },
        { platform: '百度网盘', url: '' },
      ],
    },
    {
      label: '《Wake me up when September ends》印刷集团基地',
      links: [
        { platform: '123网盘', url: 'https://1813747553.share.123pan.cn/123pan/ZOalVv-vBSud' },
        { platform: '百度网盘', url: '' },
      ],
    },
  ],
}