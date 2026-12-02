<script setup>
import { useUiStore } from '@/stores/ui'
import AppIcon from './AppIcon.vue'

const ui = useUiStore()
</script>

<template>
  <Teleport to="body">
    <div class="toast-host" role="status" aria-live="polite">
      <TransitionGroup name="toast">
        <button
          v-for="item in ui.toasts"
          :key="item.id"
          class="toast"
          :class="`toast--${item.type}`"
          @click="ui.dismiss(item.id)"
        >
          <AppIcon :name="item.type === 'error' ? 'info' : item.type === 'info' ? 'info' : 'check'" :size="14" />
          <span>{{ item.message }}</span>
        </button>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.toast-host {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 4000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--green);
  color: var(--on-green);
  font-size: 12.5px;
  letter-spacing: 0.02em;
  box-shadow: 0 10px 30px -10px rgba(29, 34, 28, 0.45);
}

.toast--error {
  background: var(--clay);
}

.toast--info {
  background: var(--ink);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s, transform 0.25s var(--ease);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.97);
}
</style>
