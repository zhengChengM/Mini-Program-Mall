<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { navGroups } from '@/config/nav'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const mall = useMallStore()
const ui = useUiStore()

const badgeOf = (key) => {
  const map = {
    pendingShip: mall.pendingShip,
    pendingReviews: mall.pendingReviews,
    refunding: mall.refunding
  }
  return map[key] || 0
}

const collapsed = computed(() => ui.collapsed)
</script>

<template>
  <aside class="side" :class="{ 'is-collapsed': collapsed, 'is-open': ui.mobileOpen }">
    <div class="side__brand">
      <div class="side__mark">拾</div>
      <div class="side__brand-text">
        <strong>拾野</strong>
        <span>SHIYE · ADMIN</span>
      </div>
      <button class="side__close" aria-label="关闭菜单" @click="ui.closeMobile()">
        <AppIcon name="close" :size="16" />
      </button>
    </div>

    <div class="side__scroll">
      <nav class="side__nav">
        <div v-for="group in navGroups" :key="group.group" class="nav-group">
          <p class="nav-group__label">{{ group.group }}</p>
          <RouterLink
            v-for="item in group.items"
            :key="item.name"
            :to="item.path"
            class="nav-item"
            :class="{ 'is-active': route.name === item.name }"
            :title="collapsed ? item.label : undefined"
          >
            <AppIcon :name="item.icon" :size="17" class="nav-item__icon" />
            <span class="nav-item__label">{{ item.label }}</span>
            <span v-if="item.badge && badgeOf(item.badge)" class="nav-item__badge">
              {{ badgeOf(item.badge) }}
            </span>
          </RouterLink>
        </div>
      </nav>
    </div>

    <div class="side__foot">
      <div class="store-card">
        <span class="store-card__dot" />
        <div class="store-card__text">
          <strong>店铺营业中</strong>
          <span>拾野 · 山野生活</span>
        </div>
      </div>
      <button class="side__collapse" :title="collapsed ? '展开侧边栏' : '收起侧边栏'" @click="ui.toggleSidebar()">
        <AppIcon :name="collapsed ? 'chevronRight' : 'chevronLeft'" :size="14" />
      </button>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.side {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 200;
  width: var(--sidebar-w);
  display: flex;
  flex-direction: column;
  color: var(--on-green);
  background:
    radial-gradient(420px 240px at 12% -4%, rgba(199, 164, 105, 0.14), transparent 65%),
    linear-gradient(180deg, #1f3a2e 0%, #1a3228 100%);
  border-right: 1px solid rgba(0, 0, 0, 0.12);
  transition: width 0.28s var(--ease), transform 0.3s var(--ease);
}

.side__brand {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 22px 20px 18px;
  flex-shrink: 0;
}

.side__mark {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid rgba(247, 242, 232, 0.32);
  background: rgba(247, 242, 232, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--serif);
  font-size: 17px;
  color: #eadfc9;
  flex-shrink: 0;
}

.side__brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  overflow: hidden;
  white-space: nowrap;

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 18px;
    letter-spacing: 0.14em;
  }

  span {
    margin-top: 3px;
    font-size: 8.5px;
    letter-spacing: 0.2em;
    color: rgba(247, 242, 232, 0.42);
  }
}

.side__close {
  display: none;
  margin-left: auto;
  color: rgba(247, 242, 232, 0.6);
}

.side__scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding-bottom: 12px;

  &::-webkit-scrollbar {
    width: 0;
  }
}

.side__nav {
  padding: 0 10px;
}

.nav-group__label {
  padding: 16px 12px 7px;
  font-size: 9.5px;
  letter-spacing: 0.2em;
  color: rgba(247, 242, 232, 0.34);
  white-space: nowrap;
  overflow: hidden;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  height: 38px;
  margin-bottom: 2px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 13px;
  color: rgba(247, 242, 232, 0.66);
  letter-spacing: 0.02em;
  transition: background 0.16s, color 0.16s;
  white-space: nowrap;

  &:hover {
    background: rgba(247, 242, 232, 0.06);
    color: rgba(247, 242, 232, 0.92);
  }

  &.is-active {
    background: rgba(247, 242, 232, 0.1);
    color: #f7f2e8;
  }

  &.is-active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 10px;
    bottom: 10px;
    width: 2px;
    border-radius: 2px;
    background: var(--gold);
  }

  &.is-active .nav-item__icon {
    color: var(--gold);
  }
}

.nav-item__icon {
  flex-shrink: 0;
  color: rgba(247, 242, 232, 0.5);
  transition: color 0.16s;
}

.nav-item__label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-item__badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(199, 164, 105, 0.2);
  color: #e3c994;
  font-size: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
}

.side__foot {
  flex-shrink: 0;
  padding: 12px 14px 16px;
  border-top: 1px solid rgba(247, 242, 232, 0.08);
  display: flex;
  align-items: center;
  gap: 8px;
}

.store-card {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 9px 10px;
  border-radius: 9px;
  background: rgba(247, 242, 232, 0.05);
  border: 1px solid rgba(247, 242, 232, 0.07);
}

.store-card__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8fbf9c;
  box-shadow: 0 0 0 3px rgba(143, 191, 156, 0.16);
  flex-shrink: 0;
}

.store-card__text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
  overflow: hidden;
  white-space: nowrap;

  strong {
    font-size: 11.5px;
    font-weight: 500;
    color: rgba(247, 242, 232, 0.86);
  }

  span {
    font-size: 10px;
    color: rgba(247, 242, 232, 0.38);
  }
}

.side__collapse {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(247, 242, 232, 0.5);
  flex-shrink: 0;
  transition: background 0.16s, color 0.16s;

  &:hover {
    background: rgba(247, 242, 232, 0.08);
    color: rgba(247, 242, 232, 0.9);
  }
}

/* 折叠态 */
.side.is-collapsed {
  width: 72px;

  .side__brand {
    padding: 22px 0 18px;
    justify-content: center;
  }

  .side__brand-text,
  .nav-group__label,
  .nav-item__label,
  .store-card__text {
    display: none;
  }

  .side__nav {
    padding: 0 10px;
  }

  .nav-group {
    padding-top: 6px;
  }

  .nav-item {
    justify-content: center;
    padding: 0;
  }

  .nav-item__icon {
    color: rgba(247, 242, 232, 0.62);
  }

  .nav-item__badge {
    position: absolute;
    top: 4px;
    right: 6px;
    min-width: 15px;
    height: 15px;
    padding: 0 4px;
    font-size: 9px;
  }

  .side__foot {
    justify-content: center;
    padding: 12px 10px 16px;
  }

  .store-card {
    display: none;
  }
}

@media (max-width: 1024px) {
  .side {
    transform: translateX(-100%);
    width: var(--sidebar-w) !important;
    box-shadow: 24px 0 60px -30px rgba(0, 0, 0, 0.5);
  }

  .side.is-open {
    transform: none;
  }

  .side__close {
    display: inline-flex;
  }

  .side__brand-text,
  .nav-group__label,
  .nav-item__label,
  .store-card__text {
    display: flex !important;
  }

  .nav-item {
    justify-content: flex-start !important;
    padding: 0 12px !important;
  }

  .nav-item__badge {
    position: static !important;
    min-width: 18px !important;
    height: 18px !important;
    font-size: 10px !important;
  }

  .side__collapse {
    display: none;
  }
}
</style>
