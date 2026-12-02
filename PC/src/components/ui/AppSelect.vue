<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useSlots, watch } from 'vue'

/**
 * 主题下拉选择
 * ------------------------------------------------------------------
 * 用法与原生 select 一致，直接写 option 即可：
 *   <AppSelect v-model="status" class="select">
 *     <option value="all">全部</option>
 *   </AppSelect>
 * 展开面板 Teleport 到 body，避免被表格/抽屉裁剪。
 */
const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: '' },
  placeholder: { type: String, default: '请选择' },
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'change'])

const slots = useSlots()
const open = ref(false)
const triggerRef = ref(null)
const popStyle = ref({})

const textOf = (children) => {
  if (children === null || children === undefined) return ''
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(textOf).join('')
  if (typeof children === 'object' && children.children) return textOf(children.children)
  return ''
}

const options = computed(() => {
  const list = []
  const walk = (nodes) => {
    for (const node of nodes || []) {
      if (!node) continue
      if (node.type === 'option') {
        const label = textOf(node.children).trim()
        const value = node.props && node.props.value !== undefined ? node.props.value : label
        list.push({ value, label })
      } else if (Array.isArray(node.children)) {
        walk(node.children)
      }
    }
  }
  walk(slots.default ? slots.default() : [])
  return list
})

const isSame = (a, b) => a === b || String(a) === String(b)
const current = computed(() => options.value.find((item) => isSame(item.value, props.modelValue)))
const currentLabel = computed(() => (current.value ? current.value.label : props.placeholder))

const updatePosition = () => {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const gap = 6
  const maxHeight = 280
  const below = window.innerHeight - rect.bottom - gap
  const above = rect.top - gap
  const openUp = below < 140 && above > below
  popStyle.value = {
    left: `${Math.round(rect.left)}px`,
    width: `${Math.round(Math.max(rect.width, 150))}px`,
    maxHeight: `${Math.round(Math.min(maxHeight, Math.max(openUp ? above : below, 120)))}px`,
    ...(openUp
      ? { bottom: `${Math.round(window.innerHeight - rect.top + gap)}px` }
      : { top: `${Math.round(rect.bottom + gap)}px` })
  }
}

const onDocDown = (event) => {
  if (!open.value) return
  if (triggerRef.value && triggerRef.value.contains(event.target)) return
  if (event.target && event.target.closest && event.target.closest('.asel-pop')) return
  open.value = false
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && open.value) open.value = false
}

const bind = () => {
  document.addEventListener('mousedown', onDocDown)
  window.addEventListener('scroll', updatePosition, true)
  window.addEventListener('resize', updatePosition)
}

const unbind = () => {
  document.removeEventListener('mousedown', onDocDown)
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
}

watch(open, (value) => {
  if (value) {
    bind()
    nextTick(updatePosition)
  } else {
    unbind()
  }
})

const toggle = () => {
  if (props.disabled) return
  open.value = !open.value
}

const pick = (option) => {
  emit('update:modelValue', option.value)
  emit('change', option.value)
  open.value = false
}

onBeforeUnmount(() => {
  unbind()
  document.removeEventListener('keydown', onKeydown)
})

document.addEventListener('keydown', onKeydown)
</script>

<template>
  <div
    ref="triggerRef"
    class="asel"
    :class="{ 'is-open': open, 'is-disabled': disabled }"
    role="button"
    tabindex="0"
    :aria-expanded="open"
    @click="toggle"
    @keydown.enter.prevent="toggle"
    @keydown.space.prevent="toggle"
  >
    <span class="asel__label">{{ currentLabel }}</span>
    <span class="asel__caret" />

    <Teleport to="body">
      <Transition name="asel">
        <div v-if="open" class="asel-pop" :style="popStyle">
          <button
            v-for="option in options"
            :key="String(option.value)"
            type="button"
            class="asel-option"
            :class="{ 'is-active': isSame(option.value, modelValue) }"
            @click="pick(option)"
          >
            {{ option.label }}
          </button>
          <div v-if="!options.length" class="asel-empty">暂无可选项</div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped lang="scss">
.asel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-sizing: border-box;
  cursor: pointer;
  outline: none;
  line-height: 1.2;
  text-align: left;

  &.is-disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.asel__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.asel__caret {
  width: 0;
  height: 0;
  flex-shrink: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid var(--muted);
  transition: transform 0.18s var(--ease, ease);
}

.asel.is-open .asel__caret {
  transform: rotate(180deg);
}

.asel-pop {
  position: fixed;
  z-index: 3300;
  padding: 6px;
  overflow-y: auto;
  background: var(--card);
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  box-shadow: 0 18px 40px -18px rgba(29, 34, 28, 0.35);
}

.asel-option {
  display: block;
  width: 100%;
  padding: 8px 10px;
  border-radius: 7px;
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--ink-2);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    background: var(--surface-2);
  }

  &.is-active {
    background: var(--green);
    color: var(--on-green);
  }
}

.asel-empty {
  padding: 14px 10px;
  font-size: 12px;
  color: var(--muted);
  text-align: center;
}

.asel-enter-active,
.asel-leave-active {
  transition: opacity 0.16s, transform 0.16s;
  transform-origin: top center;
}

.asel-enter-from,
.asel-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}
</style>
