export const signalDetails = [
  {
    image: 'front',
    caption: '正面',
    title: '防护外壳',
    alt: '信号 02 的完整正面设定，展示从头部到鞋靴的造型与透明防护外壳',
    width: 290,
    height: 593,
  },
  {
    image: 'back',
    caption: '背面',
    title: '背部装备',
    alt: '信号 02 的完整背面设定，展示背负装置、分片下摆与鞋靴',
    width: 290,
    height: 593,
  },
  {
    image: 'blade-full',
    caption: '武器',
    title: '信号长刃',
    alt: '从刀尖到刀柄完整展示的信号长刃',
    width: 142,
    height: 514,
  },
].map(detail => ({
  ...detail,
  src: `${import.meta.env.BASE_URL}assets/approved/web/signal-02-${detail.image}.webp`,
}))
