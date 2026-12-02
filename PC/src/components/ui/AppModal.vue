<script setup>
import { watch, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  eyebrow: { type: String, default: '' },
  width: { type: Number, default: 520 }
})

const emit = defineEmits(['update:modelValue'])

const close = () => emit('update:modelValue', false)

const onKeydown = (event) => {
  if (event.key === 'Escape' && props.modelValue) close()
}

watch(
  () => props.modelValue,
  (value) => {
    document.body.style.overflow = value ? 'hidden' : ''
    if (value) window.addEventListener('keydown', onKeydown)
    else window.removeEventListener('keydown', onKeydown)
  }
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="modelValue" class="modal-root" @click.self="close">
        <div class="modal-card" :style="{ maxWidth: `${width}px` }" role="dialog" aria-modal="true" :aria-label="title">
          <header class="modal-head">
            <div class="grow">
              <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
              <h3 class="modal-title">{{ title }}</h3>
              <p v-if="subtitle" class="modal-sub">{{ subtitle }}</p>
            </div>
            <button class="icon-btn" aria-label="关闭" @click="close">
              <AppIcon name="close" :size="16" />
            </button>
          </header>
          <div class="modal-body">
            <slot />
          </div>
          <footer class="modal-foot">
            <slot name="footer">
              <button class="btn btn--ghost" @click="close">取消</button>
            </slot>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.modal-root {
  position: fixed;
  inset: 0;
  z-index: 3200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(29, 34, 28, 0.4);
  backdrop-filter: blur(3px);
}

.modal-card {
  width: 100%;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 90vh;
}

.modal-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 22px 24px 14px;
}

.modal-title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 20px;
  margin-top: 4px;
}

.modal-sub {
  margin-top: 3px;
  font-size: 12px;
  color: var(--muted);
}

.modal-body {
  padding: 8px 24px 20px;
  overflow-y: auto;
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 24px;
  border-top: 1px solid var(--line);
  background: var(--card);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.22s;
}

.modal-fade-enter-active .modal-card,
.modal-fade-leave-active .modal-card {
  transition: transform 0.26s var(--ease);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .modal-card,
.modal-fade-leave-to .modal-card {
  transform: translateY(12px) scale(0.98);
}
</style>
