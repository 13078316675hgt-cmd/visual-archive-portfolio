export const signalDetails = [
  { image: 'shell', title: '防护外壳', alt: '三角支撑纹与半透明外壳的正面结构' },
  { image: 'harness', title: '背部装备', alt: '后视图的模块化背负装置与透明护片' },
  { image: 'blade', title: '信号长刃', alt: '信号长刃的荧光标记、机械护手与刀柄' },
].map(detail => ({
  ...detail,
  src: `${import.meta.env.BASE_URL}assets/approved/web/signal-02-${detail.image}-320.webp`,
}))
