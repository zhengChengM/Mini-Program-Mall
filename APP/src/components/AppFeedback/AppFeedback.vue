<template>
  <view>
    <!-- 轻提示 -->
    <view v-if="state.toast.visible" class="fb-toast">
      <text class="fb-toast-text">{{ state.toast.text }}</text>
    </view>

    <!-- 加载中 -->
    <view v-if="state.loading.visible" class="fb-loading">
      <view class="fb-loading-card">
        <view class="fb-spinner" />
        <text class="fb-loading-text">{{ state.loading.text }}</text>
      </view>
    </view>

    <!-- 确认 / 输入弹窗 -->
    <view v-if="state.dialog.visible" class="fb-root fb-root--dialog">
      <view class="fb-mask" />
      <view class="fb-dialog">
        <text class="fb-title serif">{{ state.dialog.title }}</text>
        <text v-if="state.dialog.message" class="fb-message">{{ state.dialog.message }}</text>
        <text v-if="state.dialog.detail" class="fb-detail">{{ state.dialog.detail }}</text>
        <input
          v-if="state.dialog.mode === 'prompt'"
          v-model="state.dialog.value"
          class="fb-input"
          :type="state.dialog.inputType"
          :placeholder="state.dialog.placeholder"
          placeholder-class="fb-ph"
        />
        <view class="fb-actions">
          <view v-if="state.dialog.showCancel" class="fb-btn fb-btn--cancel" @tap="onCancel">
            {{ state.dialog.cancelText }}
          </view>
          <view
            class="fb-btn"
            :class="state.dialog.danger ? 'fb-btn--danger' : 'fb-btn--primary'"
            @tap="onConfirm"
          >
            {{ state.dialog.confirmText }}
          </view>
        </view>
      </view>
    </view>

    <!-- 动作面板 -->
    <view v-if="state.sheet.visible" class="fb-root fb-root--sheet">
      <view class="fb-mask" @tap="onSheetCancel" />
      <view class="fb-sheet">
        <text v-if="state.sheet.title" class="fb-sheet-title">{{ state.sheet.title }}</text>
        <view
          v-for="(item, index) in state.sheet.items"
          :key="index"
          class="fb-sheet-item"
          @tap="onSheetPick(index)"
        >
          {{ item }}
        </view>
        <view class="fb-sheet-cancel" @tap="onSheetCancel">取消</view>
        <view class="safe-bottom" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { feedbackState as state, resolveDialog, resolveSheet } from '@/utils/feedback'

const onConfirm = () => resolveDialog(true)
const onCancel = () => resolveDialog(false)
const onSheetPick = (index) => resolveSheet(index)
const onSheetCancel = () => resolveSheet(-1)
</script>

<style lang="scss" scoped>
.fb-root {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
}
.fb-root--sheet {
  align-items: flex-end;
}
.fb-mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(20, 24, 19, 0.42);
  animation: fb-fade 0.2s ease both;
}

/* ---------- 轻提示 ---------- */
.fb-toast {
  position: fixed;
  left: 50%;
  bottom: calc(150rpx + env(safe-area-inset-bottom));
  z-index: 1300;
  max-width: 76vw;
  padding: 18rpx 32rpx;
  border-radius: var(--r-pill);
  background: var(--ink);
  transform: translateX(-50%);
  animation: fb-toast-in 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.fb-toast-text {
  font-size: 24rpx;
  line-height: 1.6;
  letter-spacing: 1rpx;
  color: var(--paper);
  text-align: center;
}

/* ---------- 加载中 ---------- */
.fb-loading {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1400;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(20, 24, 19, 0.18);
  animation: fb-fade 0.18s ease both;
}
.fb-loading-card {
  min-width: 240rpx;
  padding: 36rpx 44rpx 32rpx;
  border-radius: var(--r-card);
  border: var(--card-border);
  background: var(--card);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
}
.fb-spinner {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  border: 4rpx solid var(--line);
  border-top-color: var(--green);
  animation: fb-spin 0.8s linear infinite;
}
.fb-loading-text {
  font-size: 23rpx;
  letter-spacing: 1rpx;
  color: var(--ink-2);
}

/* ---------- 确认弹窗 ---------- */
.fb-dialog {
  position: relative;
  z-index: 1;
  width: 600rpx;
  max-width: 84vw;
  padding: 42rpx 36rpx 32rpx;
  border-radius: var(--r-card);
  border: var(--card-border);
  background: var(--card);
  animation: fb-pop 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.fb-title {
  display: block;
  font-size: 34rpx;
  letter-spacing: 2rpx;
  line-height: 1.4;
  color: var(--ink);
  text-align: center;
}
.fb-message {
  display: block;
  margin-top: 20rpx;
  font-size: 25rpx;
  line-height: 1.75;
  color: var(--ink-2);
  text-align: center;
}
.fb-detail {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: var(--muted);
  text-align: center;
}
.fb-input {
  height: 84rpx;
  margin-top: 26rpx;
  padding: 0 24rpx;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  font-size: 26rpx;
  color: var(--ink);
}
.fb-ph {
  color: var(--muted);
}
.fb-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 34rpx;
}
.fb-btn {
  flex: 1;
  height: 84rpx;
  border-radius: var(--r-btn);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  letter-spacing: 2rpx;
  transition: opacity 0.2s;

  &:active {
    opacity: 0.85;
  }
}
.fb-btn--cancel {
  background: var(--surface-2);
  color: var(--ink-2);
}
.fb-btn--primary {
  background: var(--green);
  color: #f7f2e8;
}
.fb-btn--danger {
  background: var(--clay);
  color: #fff;
}

/* ---------- 动作面板 ---------- */
.fb-sheet {
  position: relative;
  z-index: 1;
  width: 100%;
  padding-top: 10rpx;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--card);
  animation: fb-sheet-up 0.26s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.fb-sheet-title {
  display: block;
  padding: 26rpx 40rpx 16rpx;
  font-size: 21rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
  text-align: center;
}
.fb-sheet-item {
  height: 104rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 27rpx;
  color: var(--ink);
  border-top: 1rpx solid var(--line);

  &:active {
    background: var(--surface-2);
  }
}
.fb-sheet-cancel {
  height: 104rpx;
  margin-top: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  letter-spacing: 2rpx;
  color: var(--muted);
  border-top: 1rpx solid var(--line);
  background: var(--paper);
}

@keyframes fb-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes fb-pop {
  from {
    opacity: 0;
    transform: translateY(20rpx) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
@keyframes fb-sheet-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}
@keyframes fb-toast-in {
  from {
    opacity: 0;
    transform: translate(-50%, 16rpx);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}
@keyframes fb-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
