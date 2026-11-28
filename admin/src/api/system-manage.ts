import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

const isStaticPreview = import.meta.env.DEV && import.meta.env.VITE_PREVIEW_STATIC === 'true'

/**
 * 获取角色分页列表（保留作为 useTable 联调参考）
 * TODO: 联调时按 epsda-auth 实际角色分页接口核对，并移除静态预览分支
 */
export function fetchGetRoleList(params: Api.SystemManage.RoleSearchParams) {
  if (isStaticPreview) {
    return Promise.resolve<Api.SystemManage.RoleList>({
      pageNum: params.pageNum ?? 1,
      pageSize: params.pageSize ?? 20,
      total: 2,
      records: [
        {
          roleId: '1000000000000000001',
          roleName: '超级管理员',
          roleCode: 'R_SUPER',
          description: '拥有系统全部管理权限',
          enabled: true,
          createTime: '2026-11-28 10:00:00'
        },
        {
          roleId: '1000000000000000002',
          roleName: '系统管理员',
          roleCode: 'R_ADMIN',
          description: '负责日常业务与后台运营管理',
          enabled: true,
          createTime: '2026-11-28 10:30:00'
        }
      ]
    })
  }

  return request.get<Api.SystemManage.RoleList>({
    url: '/api/admin/roles/page',
    params
  })
}

/**
 * 获取当前管理员动态菜单树（VITE_ACCESS_MODE = backend 模式入口）
 * TODO: 联调时按后端菜单树接口路径与字段结构核对
 */
export function fetchGetMenuList() {
  return request.get<AppRouteRecord[]>({
    url: '/api/admin/auth/menus'
  })
}
