<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMallStore } from '@/stores/mall'
import { useUiStore } from '@/stores/ui'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const ui = useUiStore()

const form = reactive({ account: '', password: '' })
const remember = ref(true)
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

const REMEMBER_KEY = 'shiye_admin_account'

onMounted(() => {
  const saved = localStorage.getItem(REMEMBER_KEY)
  if (saved) {
    form.account = saved
    remember.value = true
  }
})

const fillDemo = () => {
  form.account = 'admin'
  form.password = 'shiye2026'
  error.value = ''
}

const submit = async () => {
  if (loading.value) return
  error.value = ''
  loading.value = true
  const result = await auth.login({ account: form.account, password: form.password })
  loading.value = false
  if (!result.ok) {
    error.value = result.message
    return
  }
  if (remember.value) localStorage.setItem(REMEMBER_KEY, form.account.trim())
  else localStorage.removeItem(REMEMBER_KEY)
  ui.toast(`欢迎回来，${auth.displayName}`)
  // 登录后拉取一次后台全量数据
  await useMallStore().init().catch(() => {})
  router.replace(route.query.redirect || '/dashboard')
}

const forgot = () => {
  ui.toast('请联系主理人在「系统设置 · 成员」中重置密码', 'info')
}
</script>

<template>
  <div class="login">
    <section class="login__visual">
      <img class="login__img" src="/img/hero-1.jpg" alt="" />
      <div class="login__veil" />

      <div class="login__brand">
        <span class="login__mark">拾</span>
        <div>
          <strong>拾野</strong>
          <span>SHIYE · ADMIN CONSOLE</span>
        </div>
      </div>

      <div class="login__copy">
        <p class="eyebrow">NATURAL LIVING · 2026 AUTUMN</p>
        <h1>把山野的日常<br />安放得刚刚好。</h1>
        <p class="login__desc">
          商品、订单、会员与首页内容，<br />在一个安静的后台里慢慢打理。
        </p>
      </div>

      <div class="login__meta">
        <div><strong>32</strong><span>合作手艺人</span></div>
        <div><strong>14</strong><span>在售商品</span></div>
        <div><strong>6</strong><span>山野品类</span></div>
      </div>
    </section>

    <section class="login__panel">
      <div class="login__inner">
        <p class="eyebrow">WELCOME BACK</p>
        <h2 class="login__title">登录拾野中台</h2>
        <p class="login__sub">使用管理员账号继续管理你的店铺</p>

        <form class="login__form" @submit.prevent="submit">
          <label class="field">
            <span class="field__label">账号</span>
            <span class="login-input">
              <AppIcon name="user" :size="15" />
              <input
                v-model.trim="form.account"
                type="text"
                autocomplete="username"
                placeholder="请输入账号"
                @input="error = ''"
              />
            </span>
          </label>

          <label class="field">
            <span class="field__label">密码</span>
            <span class="login-input">
              <AppIcon name="lock" :size="15" />
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="请输入密码"
                @input="error = ''"
              />
              <button
                type="button"
                class="login-input__eye"
                :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                @click="showPassword = !showPassword"
              >
                <AppIcon name="eye" :size="15" />
              </button>
            </span>
          </label>

          <div class="login__row">
            <label class="check">
              <input v-model="remember" type="checkbox" />
              <span class="check__box"><AppIcon name="check" :size="10" :stroke="2.4" /></span>
              记住账号
            </label>
            <button type="button" class="btn--text" @click="forgot">忘记密码？</button>
          </div>

          <p v-if="error" class="login__error">{{ error }}</p>

          <button class="btn btn--primary login__submit" type="submit" :disabled="loading">
            {{ loading ? '正在登录…' : '进入中台' }}
            <AppIcon v-if="!loading" name="arrowRight" :size="15" />
          </button>
        </form>

        <div class="login__hint">
          <span>演示账号</span>
          <code>admin</code>
          <span class="sep">/</span>
          <code>shiye2026</code>
          <button type="button" @click="fillDemo">一键填入</button>
        </div>

        <p class="login__foot">© 2026 拾野 SHIYE · 慢一点，也抵达</p>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.login {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(420px, 0.92fr);
  background: var(--paper);
}

.login__visual {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 42px 48px;
  color: #f7f2e8;
  min-height: 100vh;
}

.login__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: slow-zoom 24s ease-out both;
}

@keyframes slow-zoom {
  from {
    transform: scale(1.08);
  }
  to {
    transform: scale(1);
  }
}

.login__veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(115deg, rgba(23, 42, 33, 0.94) 0%, rgba(27, 48, 38, 0.78) 46%, rgba(29, 34, 28, 0.42) 100%),
    radial-gradient(600px 400px at 85% 90%, rgba(199, 164, 105, 0.18), transparent 70%);
}

.login__brand {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;

  .login__mark {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid rgba(247, 242, 232, 0.34);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--serif);
    font-size: 19px;
    color: #eadfc9;
  }

  div {
    display: flex;
    flex-direction: column;
    line-height: 1.25;

    strong {
      font-family: var(--serif);
      font-weight: 400;
      font-size: 20px;
      letter-spacing: 0.16em;
    }

    span {
      font-size: 8.5px;
      letter-spacing: 0.22em;
      color: rgba(247, 242, 232, 0.44);
    }
  }
}

.login__copy {
  position: relative;
  max-width: 560px;
  padding-bottom: 12px;

  .eyebrow {
    color: rgba(247, 242, 232, 0.48);
  }

  h1 {
    font-family: var(--serif);
    font-weight: 400;
    font-size: clamp(36px, 3.6vw, 54px);
    line-height: 1.32;
    letter-spacing: 0.03em;
    margin: 18px 0 20px;
  }
}

.login__desc {
  font-size: 13.5px;
  line-height: 1.9;
  color: rgba(247, 242, 232, 0.6);
  letter-spacing: 0.03em;
}

.login__meta {
  position: relative;
  display: flex;
  gap: 46px;
  padding-top: 22px;
  border-top: 1px solid rgba(247, 242, 232, 0.14);

  div {
    display: flex;
    flex-direction: column;
  }

  strong {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 24px;
    letter-spacing: 0.04em;
  }

  span {
    margin-top: 2px;
    font-size: 10.5px;
    letter-spacing: 0.1em;
    color: rgba(247, 242, 232, 0.42);
  }
}

.login__panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 32px;
  background:
    radial-gradient(700px 400px at 110% -10%, rgba(199, 164, 105, 0.14), transparent 65%),
    var(--paper);
}

.login__inner {
  width: 100%;
  max-width: 356px;
  animation: rise-in 0.6s var(--ease) both;
}

.login__title {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 30px;
  letter-spacing: 0.02em;
  margin-top: 8px;
}

.login__sub {
  font-size: 12.5px;
  color: var(--muted);
  margin-top: 6px;
}

.login__form {
  margin-top: 30px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-input {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 44px;
  padding: 0 12px;
  background: rgba(253, 251, 246, 0.9);
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  transition: border-color 0.16s, box-shadow 0.16s;

  .app-icon {
    color: var(--muted);
  }

  &:focus-within {
    border-color: var(--green);
    box-shadow: 0 0 0 3px rgba(31, 58, 46, 0.08);
    background: #fff;
  }

  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: none;
    outline: none;
    background: transparent;
    font-size: 13px;

    &::placeholder {
      color: #aaa79b;
    }
  }
}

.login-input__eye {
  display: inline-flex;
  color: var(--muted);
  padding: 4px;
  border-radius: 4px;

  &:hover {
    color: var(--ink);
  }
}

.login__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--ink-2);
  margin-top: -2px;
}

.login__row .check {
  gap: 7px;
}

.login__error {
  padding: 9px 12px;
  border-radius: 7px;
  background: var(--clay-soft);
  color: var(--clay);
  font-size: 12px;
}

.login__submit {
  height: 44px;
  border-radius: 999px;
  font-size: 13.5px;
  letter-spacing: 0.1em;
  margin-top: 2px;
}

.login__hint {
  margin-top: 26px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 13px;
  border: 1px dashed var(--line-strong);
  border-radius: 9px;
  font-size: 11px;
  color: var(--muted);
  background: rgba(253, 251, 246, 0.5);

  code {
    font-family: var(--sans);
    font-size: 11px;
    color: var(--green);
    background: var(--green-soft);
    border-radius: 4px;
    padding: 1px 6px;
  }

  .sep {
    opacity: 0.5;
  }

  button {
    margin-left: auto;
    color: var(--green);
    font-size: 11px;

    &:hover {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }
}

.login__foot {
  margin-top: 40px;
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--muted);
}

@media (max-width: 1024px) {
  .login {
    grid-template-columns: 1fr;
  }

  .login__visual {
    min-height: 300px;
    padding: 28px;
  }

  .login__copy {
    padding: 24px 0 0;

    h1 {
      font-size: 30px;
      margin: 12px 0 8px;
    }
  }

  .login__desc,
  .login__meta {
    display: none;
  }

  .login__panel {
    padding: 34px 24px 48px;
  }
}
</style>
