// ============================================================
// 风格切换开关
// 引入哪个主题配置，项目就运行哪套风格；页面与业务代码无需改动。
// 新增主题后，只需在这里切换 import，并重新编译。
// ============================================================
// 山野风格
import activeTheme from './themes/shiye' 
// 拾拍风格
// import activeTheme from './themes/studio' 
// 小漫风格
// import activeTheme from './themes/anime' 
// 科技科幻风格
// import activeTheme from './themes/scifi'
// 现代简约风格
// import activeTheme from './themes/minimal'

export const theme = activeTheme

/**
 * 同步主题相关的系统外观：
 * - 小程序 / App 原生导航栏颜色、窗口背景色
 * - H5 页面外围背景色
 */
export const applyThemeChrome = () => {
  const chrome = theme.chrome
  if (!chrome) return
  // #ifndef H5
  try {
    uni.setNavigationBarColor({
      frontColor: chrome.frontColor,
      backgroundColor: chrome.backgroundColor
    })
    if (uni.setBackgroundColor) {
      uni.setBackgroundColor({
        backgroundColor: chrome.backgroundColor,
        backgroundColorTop: chrome.backgroundColor,
        backgroundColorBottom: chrome.backgroundColor
      })
    }
  } catch (e) {
    // 个别平台不支持时忽略
  }
  // #endif
  // #ifdef H5
  if (typeof document !== 'undefined') {
    document.body.style.backgroundColor = chrome.backgroundColor
    document.title = `${theme.brand.name} · ${theme.brand.slogan}`
  }
  // #endif
}

export default theme
