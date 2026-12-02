<script setup>
import { onLaunch } from '@dcloudio/uni-app'
import { useCartStore } from '@/store/cart'
import { useUserStore } from '@/store/user'
import { applyThemeChrome } from '@/theme'

onLaunch(() => {
  // 初始化本地状态（Mock 数据 + 本地持久化）
  useUserStore().init()
  useCartStore().init()
  applyThemeChrome()
})
</script>

<style lang="scss">
@use './theme/theme';

page {
  /* 结构型令牌兜底；配色 / 圆角 / 字体由当前主题包覆盖 */
  --sans: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', 'Noto Sans SC', Arial, sans-serif;
  --display-weight: 400;
  --display-tracking: 0;
  --on-primary: #ffffff;
  --surface-2: #f2ece0;
  --surface-3: #ece5d8;
  --r-card: 28rpx;
  --r-btn: 46rpx;
  --r-sm: 8rpx;
  --r-sheet: 36rpx;
  --r-img: 24rpx;
  --r-pill: 999rpx;
  --card-border: 1rpx solid rgba(29, 34, 28, 0.09);
  --shadow-card: none;

  min-height: 100vh;
  background: var(--paper, #f5f0e7);
  color: var(--ink, #1d221c);
  font-family: var(--sans);
  font-size: 28rpx;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

view,
text,
image,
scroll-view,
swiper,
swiper-item,
input,
textarea,
button {
  box-sizing: border-box;
}

button {
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  line-height: inherit;
  font-size: inherit;
  color: inherit;
  border-radius: 0;

  &::after {
    display: none;
  }
}

image {
  display: block;
}

/* ---------- 布局工具 ---------- */
.flex {
  display: flex;
  align-items: center;
}
.col {
  display: flex;
  flex-direction: column;
}
.between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.center {
  display: flex;
  align-items: center;
  justify-content: center;
}
.wrap {
  padding-left: 32rpx;
  padding-right: 32rpx;
}
.grow {
  flex: 1;
  min-width: 0;
}
.ellipsis {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ellipsis-2 {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-all;
}

/* ---------- 文字 ---------- */
.serif {
  font-family: var(--serif);
  font-weight: var(--display-weight);
  letter-spacing: var(--display-tracking);
}
.eyebrow {
  font-size: 20rpx;
  letter-spacing: 5rpx;
  text-transform: uppercase;
  color: var(--muted);
}
.muted {
  color: var(--muted);
}
.price {
  font-family: var(--serif);
  color: var(--ink);
  font-weight: 600;
  font-variant-numeric: tabular-nums;

  .unit {
    font-size: 0.62em;
    margin-right: 2rpx;
    font-weight: 400;
  }
}

/* ---------- 通用块 ---------- */
.card {
  background: var(--card);
  border-radius: var(--r-card);
  border: var(--card-border);
  box-shadow: var(--shadow-card);
}
.divider {
  height: 1rpx;
  background: var(--line);
}
.safe-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
.with-tabbar {
  padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
}
.page-body {
  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
}
.section {
  padding: 56rpx 32rpx 0;
}
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 28rpx;

  .title {
    font-family: var(--serif);
    font-weight: var(--display-weight);
    font-size: 40rpx;
    letter-spacing: var(--display-tracking);
    line-height: 1.25;
  }

  .sub {
    font-size: 22rpx;
    color: var(--muted);
    letter-spacing: 1rpx;
  }

  .more {
    display: flex;
    align-items: center;
    font-size: 22rpx;
    color: var(--muted);
  }
}

/* ---------- 按钮 ---------- */
.btn {
  height: 92rpx;
  border-radius: var(--r-btn);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  letter-spacing: 2rpx;
  transition: opacity 0.2s, transform 0.2s;

  &:active {
    opacity: 0.85;
    transform: scale(0.985);
  }
}
.btn--primary {
  background: var(--green);
  color: #f7f2e8;
}
.btn--clay {
  background: var(--clay);
  color: #fff;
}
.btn--ghost {
  border: 1rpx solid var(--green);
  color: var(--green);
  background: transparent;
}
.btn--light {
  background: #efeadf;
  color: var(--ink);
}
.btn--disabled {
  background: #dcd7cc !important;
  color: #fff !important;
}

.tag {
  display: inline-flex;
  align-items: center;
  height: 34rpx;
  padding: 0 12rpx;
  border-radius: var(--r-sm);
  font-size: 19rpx;
  letter-spacing: 1rpx;
  color: var(--green);
  background: rgba(31, 58, 46, 0.07);
}
.tag--clay {
  color: var(--clay);
  background: rgba(182, 92, 63, 0.08);
}

/* ---------- 图标（纯 CSS，避免依赖字体/图片资源） ---------- */
.ic {
  display: inline-block;
  position: relative;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.ic--back::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 5px;
  width: 9px;
  height: 9px;
  border-left: 1.6px solid currentColor;
  border-bottom: 1.6px solid currentColor;
  transform: rotate(45deg);
}
.ic--close::before,
.ic--close::after {
  content: '';
  position: absolute;
  left: 2px;
  top: 8px;
  width: 14px;
  height: 1.6px;
  border-radius: 2px;
  background: currentColor;
}
.ic--close::before {
  transform: rotate(45deg);
}
.ic--close::after {
  transform: rotate(-45deg);
}
.ic--chevron::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 6px;
  width: 7px;
  height: 7px;
  border-right: 1.6px solid currentColor;
  border-bottom: 1.6px solid currentColor;
  transform: rotate(-45deg);
}
.ic--down::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 4px;
  width: 7px;
  height: 7px;
  border-right: 1.6px solid currentColor;
  border-bottom: 1.6px solid currentColor;
  transform: rotate(45deg);
}
.ic--search::before {
  content: '';
  position: absolute;
  left: 1px;
  top: 1px;
  width: 12px;
  height: 12px;
  border: 1.6px solid currentColor;
  border-radius: 50%;
}
.ic--search::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 2px;
  width: 6px;
  height: 1.6px;
  border-radius: 2px;
  background: currentColor;
  transform: rotate(45deg);
  transform-origin: right center;
}
.ic--filter::before,
.ic--filter::after {
  content: '';
  position: absolute;
  left: 0;
  height: 1.6px;
  border-radius: 2px;
  background: currentColor;
}
.ic--filter::before {
  top: 5px;
  width: 18px;
  box-shadow: 2px 5px 0 -0.4px currentColor, 4px 10px 0 -0.4px currentColor;
}
.ic--filter::after {
  display: none;
}
.ic--sort::before {
  content: '';
  position: absolute;
  left: 6px;
  top: 1px;
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-bottom: 5px solid currentColor;
}
.ic--sort::after {
  content: '';
  position: absolute;
  left: 6px;
  bottom: 1px;
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 5px solid currentColor;
}
.ic--check::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 2px;
  width: 6px;
  height: 11px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(42deg);
}

/* ---------- 动画 ---------- */
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(26rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.rise {
  animation: rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* ---------- 表单 ---------- */
.field {
  display: flex;
  align-items: center;
  height: 104rpx;
  border-bottom: 1rpx solid var(--line);

  .label {
    width: 140rpx;
    font-size: 26rpx;
    color: var(--ink-2);
  }

  input {
    flex: 1;
    font-size: 28rpx;
    color: var(--ink);
  }
}

/* 自定义滚动条（H5） */
::-webkit-scrollbar {
  width: 0;
  height: 0;
  background: transparent;
}
</style>
