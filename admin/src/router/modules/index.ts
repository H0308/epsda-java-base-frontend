import { AppRouteRecord } from '@/types/router'
import { dashboardRoutes } from './dashboard'
import { systemRoutes } from './system'

/**
 * 本地路由模块定义
 *
 * 当前项目默认启用 VITE_ACCESS_MODE = backend（后端接口返回菜单树），
 * 此处仅保留基础结构作为后端菜单契约参考及 frontend 模式兜底。
 */
export const routeModules: AppRouteRecord[] = [dashboardRoutes, systemRoutes]
