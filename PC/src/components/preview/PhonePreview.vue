<script setup>
import { computed, ref, watch } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const props = defineProps({
  content: { type: Object, required: true },
  categories: { type: Array, default: () => [] },
  goodsMap: { type: Object, default: () => ({}) }
})

const heroes = computed(() => (props.content.heroes || []).filter((item) => item.enabled !== false))
const talents = computed(() => (props.content.talents || []).filter((item) => item.enabled !== false))

const heroIndex = ref(0)
const activeHero = computed(() => heroes.value[heroIndex.value] || heroes.value[0] || null)

watch(heroes, (list) => {
  if (heroIndex.value > list.length - 1) heroIndex.value = 0
})

const featured = computed(() =>
  (props.content.featured || []).map((id) => props.goodsMap[id]).filter(Boolean)
)

const activeCategories = computed(() => props.categories.filter((item) => item.status !== 'off'))

const lines = (text) => String(text || '').split('\n').filter(Boolean)

const price = (value) => `¥${Number(value || 0).toLocaleString('zh-CN')}`
</script>

<template>
  <div class="phone">
    <div class="phone__screen">
      <div class="phone__status">
        <span>9:41</span>
        <span class="phone__status-right">
          <span class="phone__signal" /><span class="phone__battery" />
        </span>
      </div>

      <div class="phone__content">
        <header class="m-topbar">
          <div class="m-brand">
            <strong>拾野</strong>
            <span>SHIYE</span>
          </div>
          <div class="m-search">
            <AppIcon name="search" :size="10" />
            <span>搜索器物 · 茶事 · 香氛</span>
          </div>
        </header>

        <div v-if="activeHero" class="m-hero">
          <img :src="activeHero.image" alt="" />
          <div class="m-hero__shade" />
          <span v-if="heroes.length > 1" class="m-hero__count num">
            0{{ heroIndex + 1 }} / 0{{ heroes.length }}
          </span>
          <div class="m-hero__copy">
            <span class="m-eyebrow">{{ activeHero.eyebrow }}</span>
            <h3>
              <span v-for="(line, index) in lines(activeHero.title)" :key="index">{{ line }}</span>
            </h3>
            <p>{{ activeHero.desc }}</p>
            <span class="m-cta">{{ activeHero.cta }} →</span>
          </div>
        </div>

        <div v-if="heroes.length > 1" class="m-hero__dots">
          <button
            v-for="(hero, index) in heroes"
            :key="hero.id"
            type="button"
            :class="{ 'is-on': heroIndex === index }"
            :aria-label="`查看第 ${index + 1} 张轮播图`"
            @click="heroIndex = index"
          />
        </div>

        <div class="m-notes">
          <template v-for="(note, index) in content.notes" :key="note">
            <span v-if="index" class="m-notes__sep" />
            <span>{{ note }}</span>
          </template>
        </div>

        <div class="m-rail">
          <div v-for="category in activeCategories" :key="category.id" class="m-rail__item">
            <img :src="category.image" alt="" />
            <span>{{ category.name }}</span>
          </div>
        </div>

        <section class="m-section">
          <div class="m-section__head">
            <div>
              <h4>{{ content.featuredTitle }}</h4>
              <p>{{ content.featuredDesc }}</p>
            </div>
            <span class="m-more">全部 ›</span>
          </div>
          <div class="m-goods">
            <div v-for="good in featured" :key="good.id" class="m-goods__item">
              <img :src="good.cover" alt="" />
              <p>{{ good.name }}</p>
              <span>{{ price(good.price) }}</span>
            </div>
          </div>
        </section>

        <section class="m-section">
          <div class="m-editorial">
            <img :src="content.editorial.image" alt="" />
            <div class="m-editorial__shade" />
            <div class="m-editorial__copy">
              <span class="m-eyebrow">{{ content.editorial.eyebrow }}</span>
              <h4>
                <span v-for="(line, index) in lines(content.editorial.title)" :key="index">{{ line }}</span>
              </h4>
              <p>{{ content.editorial.desc }}</p>
              <span class="m-cta">{{ content.editorial.cta }} →</span>
            </div>
          </div>
        </section>

        <section v-if="talents.length" class="m-section">
          <div class="m-section__head">
            <div>
              <h4>{{ content.talentsTitle || '达人推荐' }}</h4>
              <p>{{ content.talentsDesc }}</p>
            </div>
          </div>
          <div class="m-talents">
            <div v-for="talent in talents" :key="talent.id" class="m-talent">
              <img :src="talent.avatar" alt="" />
              <div class="m-talent__info">
                <p>{{ talent.quote }}</p>
                <span>{{ talent.name }} · {{ talent.role }}</span>
              </div>
            </div>
          </div>
        </section>

        <footer class="m-footer">
          <strong>拾野</strong>
          <span>慢一点，也抵达</span>
        </footer>
      </div>

      <nav class="m-tabbar">
        <span class="is-active"><AppIcon name="dashboard" :size="14" />首页</span>
        <span><AppIcon name="search" :size="14" />发现</span>
        <span><AppIcon name="order" :size="14" />购物车</span>
        <span><AppIcon name="user" :size="14" />我的</span>
      </nav>
    </div>
  </div>
</template>

<style scoped lang="scss">
.phone {
  width: 338px;
  max-width: 100%;
  padding: 10px;
  border-radius: 42px;
  background: linear-gradient(160deg, #26342c, #131b16);
  box-shadow: 0 30px 60px -30px rgba(29, 34, 28, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  margin: 0 auto;
}

.phone__screen {
  position: relative;
  height: 676px;
  border-radius: 32px;
  overflow: hidden;
  background: #f5f0e7;
  display: flex;
  flex-direction: column;
}

.phone__status {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px 4px;
  font-size: 9px;
  font-weight: 600;
  color: var(--ink);
  background: var(--paper);
}

.phone__status-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.phone__signal {
  width: 12px;
  height: 7px;
  background: linear-gradient(
    90deg,
    var(--ink) 0 2px,
    transparent 2px 4px,
    var(--ink) 4px 6px,
    transparent 6px 8px,
    var(--ink) 8px 10px,
    transparent 10px 12px
  );
  clip-path: polygon(0 100%, 0 70%, 25% 70%, 25% 50%, 50% 50%, 50% 30%, 75% 30%, 75% 10%, 100% 10%, 100% 100%);
}

.phone__battery {
  width: 16px;
  height: 8px;
  border: 1px solid var(--ink);
  border-radius: 2px;
  position: relative;
  opacity: 0.8;

  &::before {
    content: '';
    position: absolute;
    inset: 1.5px;
    width: 9px;
    background: var(--ink);
    border-radius: 1px;
  }
}

.phone__content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 54px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.m-topbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px 12px;
}

.m-brand {
  display: flex;
  flex-direction: column;
  line-height: 1.05;

  strong {
    font-family: var(--serif);
    font-size: 17px;
    font-weight: 400;
    letter-spacing: 0.1em;
  }

  span {
    font-size: 5.5px;
    letter-spacing: 0.24em;
    color: var(--muted);
  }
}

.m-search {
  flex: 1;
  height: 26px;
  border-radius: 999px;
  background: rgba(253, 251, 246, 0.8);
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 9px;
  font-size: 8px;
  color: var(--muted);
}

.m-hero {
  position: relative;
  margin: 0 14px;
  border-radius: 16px;
  overflow: hidden;
  height: 252px;
  background: var(--surface-2);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.m-hero__count {
  position: absolute;
  top: 10px;
  right: 11px;
  font-size: 6.5px;
  letter-spacing: 0.1em;
  color: rgba(247, 242, 232, 0.78);
  background: rgba(20, 26, 21, 0.28);
  border-radius: 999px;
  padding: 2px 6px;
  backdrop-filter: blur(3px);
}

.m-hero__dots {
  display: flex;
  justify-content: center;
  gap: 4px;
  padding-top: 7px;

  button {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: rgba(29, 34, 28, 0.2);
    transition: width 0.2s, background 0.2s, border-radius 0.2s;
  }

  button.is-on {
    width: 12px;
    border-radius: 2px;
    background: var(--green);
  }
}

.m-hero__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(29, 34, 28, 0.04) 30%, rgba(20, 26, 21, 0.72) 100%);
}

.m-hero__copy {
  position: absolute;
  left: 15px;
  right: 15px;
  bottom: 15px;
  color: #f7f2e8;

  h3 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 19px;
    line-height: 1.35;
    margin: 5px 0 4px;

    span {
      display: block;
    }
  }

  p {
    font-size: 8.5px;
    color: rgba(247, 242, 232, 0.72);
    line-height: 1.5;
  }
}

.m-eyebrow {
  font-size: 6.5px;
  letter-spacing: 0.18em;
  color: rgba(247, 242, 232, 0.72);
}

.m-cta {
  display: inline-block;
  margin-top: 7px;
  font-size: 8px;
  letter-spacing: 0.06em;
  border-bottom: 1px solid rgba(247, 242, 232, 0.5);
  padding-bottom: 1px;
}

.m-notes {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 14px;
  font-size: 7.5px;
  color: var(--muted);
  letter-spacing: 0.05em;
}

.m-notes__sep {
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: rgba(29, 34, 28, 0.25);
}

.m-rail {
  display: flex;
  gap: 12px;
  padding: 2px 14px 6px;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.m-rail__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;

  img {
    width: 42px;
    height: 42px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid rgba(29, 34, 28, 0.08);
  }

  span {
    font-size: 7.5px;
    color: var(--ink-2);
  }
}

.m-section {
  padding: 14px 14px 0;
}

.m-section__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 9px;
  gap: 8px;

  h4 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 14px;
    line-height: 1.25;
  }

  p {
    font-size: 7.5px;
    color: var(--muted);
    margin-top: 1px;
  }
}

.m-more {
  font-size: 7.5px;
  color: var(--muted);
  white-space: nowrap;
}

.m-goods {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 2px;

  &::-webkit-scrollbar {
    display: none;
  }
}

.m-goods__item {
  width: 92px;
  flex-shrink: 0;

  img {
    width: 92px;
    height: 104px;
    object-fit: cover;
    border-radius: 9px;
    background: var(--surface-2);
  }

  p {
    font-size: 8px;
    color: var(--ink);
    margin-top: 5px;
    line-height: 1.4;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span {
    font-family: var(--serif);
    font-size: 9px;
    color: var(--ink);
  }
}

.m-editorial {
  position: relative;
  border-radius: 13px;
  overflow: hidden;
  height: 168px;
  background: var(--surface-2);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.m-editorial__shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(20, 26, 21, 0.72), rgba(20, 26, 21, 0.12));
}

.m-editorial__copy {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  max-width: 72%;
  color: #f7f2e8;

  h4 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 14px;
    line-height: 1.4;
    margin: 4px 0;

    span {
      display: block;
    }
  }

  p {
    font-size: 7.5px;
    line-height: 1.55;
    color: rgba(247, 242, 232, 0.7);
  }
}

.m-talents {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.m-talent {
  display: flex;
  gap: 9px;
  align-items: center;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);

  img {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    object-fit: cover;
  }
}

.m-talent__info {
  min-width: 0;

  p {
    font-size: 8px;
    color: var(--ink);
    line-height: 1.5;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    font-size: 7px;
    color: var(--muted);
  }
}

.m-footer {
  margin: 20px 14px 12px;
  padding: 16px 0 10px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 14px;
    letter-spacing: 0.16em;
  }

  span {
    font-size: 6.5px;
    letter-spacing: 0.12em;
    color: var(--muted);
  }
}

.m-tabbar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: 4px;
  background: rgba(253, 251, 246, 0.94);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--line);

  span {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    font-size: 6.5px;
    color: var(--muted);

    &.is-active {
      color: var(--green);
    }
  }
}
</style>
