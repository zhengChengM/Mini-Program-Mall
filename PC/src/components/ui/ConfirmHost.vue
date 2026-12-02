<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()

const onKeydown = (event) => {
  if (event.key === 'Escape' && ui.confirmState) ui.resolveConfirm(false)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="ui.confirmState" class="confirm-mask" @click.self="ui.resolveConfirm(false)">
        <div class="confirm-card" role="dialog" aria-modal="true" :aria-label="ui.confirmState.title">
          <p class="eyebrow">CONFIRM · 操作确认</p>
          <h3 class="confirm-title">{{ ui.confirmState.title }}</h3>
          <p v-if="ui.confirmState.message" class="confirm-text">{{ ui.confirmState.message }}</p>
          <p v-if="ui.confirmState.detail" class="confirm-detail">{{ ui.confirmState.detail }}</p>
          <div class="confirm-actions">
            <button class="btn btn--ghost" @click="ui.resolveConfirm(false)">
              {{ ui.confirmState.cancelText }}
            </button>
            <button
              class="btn"
              :class="ui.confirmState.danger ? 'btn--clay' : 'btn--primary'"
              @click="ui.resolveConfirm(true)"
            >
              {{ ui.confirmState.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.confirm-mask {
  position: fixed;
  inset: 0;
  z-index: 3500;
  background: rgba(29, 34, 28, 0.4);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.confirm-card {
  width: 100%;
  max-width: 380px;
  padding: 26px 26px 20px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: var(--shadow-lg);
}

.confirm-title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 20px;
  margin: 8px 0 8px;
}

.confirm-text {
  font-size: 13px;
  color: var(--ink-2);
  line-height: 1.7;
}

.confirm-detail {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 12px;
  color: var(--ink-2);
  line-height: 1.6;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}

.modal-enter-active .confirm-card,
.modal-leave-active .confirm-card {
  transition: transform 0.25s var(--ease);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .confirm-card,
.modal-leave-to .confirm-card {
  transform: translateY(10px) scale(0.98);
}
</style>
