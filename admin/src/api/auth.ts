import request from '@/utils/http'

const isStaticPreview = import.meta.env.DEV && import.meta.env.VITE_PREVIEW_STATIC === 'true'

/**
 * 管理员登录
 * TODO: 联调时按 epsda-auth 实际管理员登录路径与入参/出参字段核对，并移除静态预览分支
 */
export function fetchLogin(params: Api.Auth.LoginParams) {
  if (isStaticPreview) {
    return Promise.resolve<Api.Auth.LoginResponse>({
      token: 'dev-preview-token'
    })
  }

  return request.post<Api.Auth.LoginResponse>({
    url: '/api/auth/admin/login',
    params
  })
}

/**
 * 获取当前登录管理员信息
 * TODO: 联调时按 epsda-auth 实际个人信息路径与出参字段核对，并移除静态预览分支
 */
export function fetchGetUserInfo() {
  if (isStaticPreview) {
    return Promise.resolve<Api.Auth.UserInfo>({
      userId: '1',
      userName: 'Admin',
      email: 'admin@epsda.local',
      roles: ['R_SUPER'],
      buttons: ['add', 'edit', 'delete']
    })
  }

  return request.get<Api.Auth.UserInfo>({
    url: '/api/admin/auth/profile'
  })
}
