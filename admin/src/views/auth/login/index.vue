<template>
  <div class="flex w-full h-screen">
    <LoginLeftView />

    <div class="relative flex-1">
      <AuthTopBar />

      <div class="auth-right-wrap">
        <div class="form">
          <h3 class="title">{{ $t('login.title') }}</h3>
          <p class="sub-title">使用管理员邮箱登录</p>
          <ElRadioGroup
            v-model="method"
            class="mt-6"
            :disabled="loading || sending"
            @change="clearSecrets"
          >
            <ElRadioButton :value="LoginMethod.PASSWORD">邮箱密码</ElRadioButton>
            <ElRadioButton :value="LoginMethod.EMAIL_CODE">邮箱验证码</ElRadioButton>
          </ElRadioGroup>

          <ElForm
            ref="formRef"
            class="mt-4"
            label-position="top"
            :model="form"
            :rules="rules"
            :disabled="loading || sending"
            @submit.prevent="handleSubmit"
          >
            <ElFormItem label="邮箱" prop="email">
              <ElInput
                v-model.trim="form.email"
                class="custom-height"
                autocomplete="username"
                inputmode="email"
                :maxlength="authLimits.email"
              />
            </ElFormItem>
            <ElFormItem v-if="method === LoginMethod.PASSWORD" label="密码" prop="password">
              <ElInput
                v-model="form.password"
                class="custom-height"
                type="password"
                autocomplete="current-password"
                :maxlength="authLimits.passwordMax"
                show-password
              />
            </ElFormItem>
            <ElFormItem v-else label="验证码" prop="verifyCode">
              <ElInput
                v-model.trim="form.verifyCode"
                class="custom-height"
                inputmode="numeric"
                autocomplete="one-time-code"
                :maxlength="authLimits.verifyCode"
              >
                <template #append>
                  <ElButton
                    :loading="sending"
                    :disabled="remainingSeconds > 0"
                    @click="handleSendCode"
                  >
                    {{ remainingSeconds > 0 ? `${remainingSeconds} 秒后重发` : '发送验证码' }}
                  </ElButton>
                </template>
              </ElInput>
            </ElFormItem>

            <ElButton
              class="mt-3 w-full custom-height"
              type="primary"
              native-type="submit"
              :loading="loading"
              v-ripple
            >
              {{ $t('login.btnText') }}
            </ElButton>
          </ElForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { fetchLogin, sendEmailCode } from '@/api/auth'
  import { authLimits, LoginMethod, VerifyCodeScene } from '@/enums/authEnum'
  import { RoutesAlias } from '@/router/routesAlias'
  import { useUserStore } from '@/store/modules/user'
  import { emailRules, passwordLengthRule } from '@/utils/auth/formRules'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

  defineOptions({ name: 'Login' })

  const userStore = useUserStore()
  const router = useRouter()
  const route = useRoute()
  const formRef = ref<FormInstance>()
  const method = ref<LoginMethod>(LoginMethod.PASSWORD)
  const form = reactive({ email: '', password: '', verifyCode: '' })
  const loading = ref(false)
  const sending = ref(false)
  const remainingSeconds = ref(0)
  let timer: ReturnType<typeof setInterval> | undefined
  let disposed = false

  const rules: FormRules<typeof form> = {
    email: emailRules,
    password: [{ required: true, message: '请输入密码', trigger: 'blur' }, passwordLengthRule],
    verifyCode: [
      {
        required: true,
        pattern: new RegExp(`^\\d{${authLimits.verifyCode}}$`),
        message: `请输入 ${authLimits.verifyCode} 位数字验证码`,
        trigger: 'blur'
      }
    ]
  }

  function clearSecrets() {
    form.password = ''
    form.verifyCode = ''
    formRef.value?.clearValidate(['password', 'verifyCode'])
  }

  function startCooldown() {
    const deadline = Date.now() + authLimits.codeCooldownSeconds * 1000
    remainingSeconds.value = authLimits.codeCooldownSeconds
    timer = setInterval(() => {
      remainingSeconds.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      if (!remainingSeconds.value) clearInterval(timer)
    }, 1000)
  }

  async function handleSendCode() {
    const formInstance = formRef.value
    if (!formInstance || loading.value || sending.value || remainingSeconds.value) return

    sending.value = true
    try {
      if (!(await formInstance.validateField('email').catch(() => false))) return
      await sendEmailCode({ email: form.email, accountType: 'ADMIN', scene: VerifyCodeScene.LOGIN })
      if (!disposed) startCooldown()
    } catch {
      // 请求层已提示错误，保留邮箱以便重试。
    } finally {
      sending.value = false
    }
  }

  async function handleSubmit() {
    const formInstance = formRef.value
    if (!formInstance || loading.value || sending.value) return

    loading.value = true
    try {
      if (!(await formInstance.validate().catch(() => false))) return

      const { email, password, verifyCode } = form
      const { tokenValue } = await fetchLogin(
        method.value === LoginMethod.PASSWORD
          ? { email, loginMethod: LoginMethod.PASSWORD, password }
          : { email, loginMethod: LoginMethod.EMAIL_CODE, verifyCode }
      )
      if (!tokenValue) {
        ElMessage.error('登录响应缺少访问令牌')
        return
      }
      if (disposed) return

      userStore.startSession(tokenValue)
      const redirect = route.query.redirect
      const target =
        typeof redirect === 'string' &&
        /^\/[^/\\]/.test(redirect) &&
        router.resolve(redirect).path !== RoutesAlias.Login
          ? redirect
          : '/'
      await router.replace(target)
    } catch {
      // 请求层已提示错误，保留表单以便重试。
    } finally {
      loading.value = false
    }
  }

  onUnmounted(() => {
    disposed = true
    clearInterval(timer)
  })
</script>

<style scoped>
  @import './style.css';
</style>
