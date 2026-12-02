<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  total: { type: Number, default: 0 },
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 8 },
  sizes: { type: Array, default: () => [8, 12, 20] },
  showSize: { type: Boolean, default: true }
})

const emit = defineEmits(['update:page', 'update:pageSize'])

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const pages = computed(() => {
  const count = pageCount.value
  const current = props.page
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  const result = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(count - 1, current + 1)
  if (start > 2) result.push('…')
  for (let i = start; i <= end; i += 1) result.push(i)
  if (end < count - 1) result.push('…')
  result.push(count)
  return result
})

const go = (page) => {
  if (typeof page !== 'number' || page === props.page) return
  emit('update:page', Math.min(Math.max(page, 1), pageCount.value))
}

const changeSize = (size) => {
  emit('update:pageSize', Number(size))
  emit('update:page', 1)
}
</script>

<template>
  <div class="pager">
    <span class="pager__total">共 {{ total }} 条</span>

    <div class="pager__pages">
      <button class="pager__arrow" :disabled="page <= 1" aria-label="上一页" @click="go(page - 1)">
        <AppIcon name="chevronLeft" :size="14" />
      </button>
      <template v-for="(item, index) in pages" :key="`${item}-${index}`">
        <span v-if="item === '…'" class="pager__ellipsis">…</span>
        <button
          v-else
          class="pager__num"
          :class="{ 'is-active': item === page }"
          @click="go(item)"
        >
          {{ item }}
        </button>
      </template>
      <button
        class="pager__arrow"
        :disabled="page >= pageCount"
        aria-label="下一页"
        @click="go(page + 1)"
      >
        <AppIcon name="chevronRight" :size="14" />
      </button>
    </div>

    <label v-if="showSize" class="pager__size">
      <AppSelect class="pager__select" :model-value="pageSize" @update:model-value="changeSize">
        <option v-for="size in sizes" :key="size" :value="size">{{ size }} 条 / 页</option>
      </AppSelect>
    </label>
  </div>
</template>

<style scoped lang="scss">
.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--muted);
}

.pager__pages {
  display: flex;
  align-items: center;
  gap: 3px;
}

.pager__arrow,
.pager__num {
  min-width: 28px;
  height: 28px;
  padding: 0 7px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: var(--ink-2);
  transition: background 0.15s, color 0.15s;

  &:hover:not(:disabled) {
    background: var(--surface-2);
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
}

.pager__num.is-active {
  background: var(--green);
  color: var(--on-green);
}

.pager__ellipsis {
  padding: 0 2px;
  color: var(--muted);
}

.pager__select {
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: 7px;
  background-color: transparent;
  color: var(--ink-2);
  font-size: 12px;
  outline: none;
  cursor: pointer;
}
</style>
