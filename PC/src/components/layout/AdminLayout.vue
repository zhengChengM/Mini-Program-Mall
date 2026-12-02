<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUiStore } from '@/stores/ui'
import SideNav from './SideNav.vue'
import TopBar from './TopBar.vue'

const ui = useUiStore()
const route = useRoute()

watch(
  () => route.fullPath,
  () => ui.closeMobile()
)
</script>

<template>
  <div class="shell" :class="{ 'is-collapsed': ui.collapsed }">
    <SideNav />

    <div class="shell__main">
      <TopBar />
      <main class="shell__content">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>
      <footer class="shell__foot">
        <span>拾野 SHIYE · 中台管理</span>
        <span>演示数据 · 仅用于产品体验</span>
      </footer>
    </div>

    <Transition name="fade">
      <div v-if="ui.mobileOpen" class="shell__mask" @click="ui.closeMobile()" /></Transition>
  </div>
</template>

<style scoped lang="scss">
.shell {
  min-height: 100vh;
}

.shell__main {
  margin-left: var(--sidebar-w);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.28s var(--ease);
}

.shell.is-collapsed .shell__main {
  margin-left: 72px;
}

.shell__content {
  flex: 1;
  width: 100%;
  max-width: 1560px;
  margin: 0 auto;
  padding: 26px 32px 36px;
}

.shell__foot {
  max-width: 1560px;
  width: 100%;
  margin: 0 auto;
  padding: 0 32px 24px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.shell__mask {
  position: fixed;
  inset: 0;
  z-index: 190;
  background: rgba(29, 34, 28, 0.32);
  backdrop-filter: blur(1px);
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.2s, transform 0.24s var(--ease);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.page-leave-to {
  opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 1024px) {
  .shell__main,
  .shell.is-collapsed .shell__main {
    margin-left: 0;
  }

  .shell__content {
    padding: 20px 18px 28px;
  }

  .shell__foot {
    padding: 0 18px 20px;
  }
}
</style>
