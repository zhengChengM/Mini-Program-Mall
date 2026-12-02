<script setup>
import { watch, onBeforeUnmount } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  eyebrow: { type: String, default: 'DETAIL · 详情' },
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
    <Transition name="drawer">
      <div v-if="modelValue" class="drawer-root">
        <div class="drawer-mask" @click="close" />
        <aside class="drawer" :style="{ width: `${width}px` }" role="dialog" aria-modal="true" :aria-label="title">
          <header class="drawer-head">
            <div class="grow">
              <p class="eyebrow">{{ eyebrow }}</p>
              <h2 class="drawer-title">{{ title }}</h2>
              <p v-if="subtitle" class="drawer-sub">{{ subtitle }}</p>
            </div>
            <button class="icon-btn" aria-label="关闭" @click="close">
              <AppIcon name="close" :size="17" />
            </button>
          </header>

          <div class="drawer-body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="drawer-foot">
            <slot name="footer" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.drawer-root {
  position: fixed;
  inset: 0;
  z-index: 3000;
}

.drawer-mask {
  position: absolute;
  inset: 0;
  background: rgba(29, 34, 28, 0.38);
  backdrop-filter: blur(2px);
}

.drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  max-width: 94vw;
  display: flex;
  flex-direction: column;
  background: var(--paper);
  border-left: 1px solid rgba(29, 34, 28, 0.12);
  box-shadow: var(--shadow-lg);
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 26px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--card);
}

.drawer-title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 22px;
  line-height: 1.3;
  margin-top: 5px;
}

.drawer-sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted);
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 22px 26px 30px;
}

.drawer-foot {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 14px 26px;
  border-top: 1px solid var(--line);
  background: var(--card);
}

.drawer-enter-active .drawer,
.drawer-leave-active .drawer {
  transition: transform 0.36s var(--ease);
}

.drawer-enter-from .drawer,
.drawer-leave-to .drawer {
  transform: translateX(100%);
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.28s;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
</style>
