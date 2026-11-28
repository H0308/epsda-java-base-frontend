import { AppRouteRecord } from '@/types/router'

/**
 * 系统管理路由参考（保留角色页作为 useTable 开发范本）
 */
export const systemRoutes: AppRouteRecord = {
  path: '/system',
  name: 'System',
  component: '/index/index',
  meta: {
    title: 'menus.system.title',
    icon: 'ri:user-3-line'
  },
  children: [
    {
      path: 'role',
      name: 'Role',
      component: '/system/role',
      meta: {
        title: 'menus.system.role',
        keepAlive: true
      }
    }
  ]
}
