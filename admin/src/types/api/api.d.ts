/**
 * API 接口类型定义模块
 *
 * 契约规范：
 * - 所有 64 位雪花主键与关联 ID 统一声明为 string，防止 JS 数值精度丢失
 * - 分页查询参数统一使用 pageNum / pageSize，响应结构对齐后端 PageResult<T>
 *
 * @module types/api/api
 */

declare namespace Api {
  /** 通用类型 */
  namespace Common {
    /** 表格内部分页状态（供 ArtTable / useTable 内部使用） */
    interface PaginationParams {
      /** 当前页码 */
      current: number
      /** 每页条数 */
      size: number
      /** 总条数 */
      total: number
    }

    /** 后端分页请求基础参数 */
    interface CommonSearchParams {
      /** 当前页码，从 1 开始 */
      pageNum: number
      /** 每页条数 */
      pageSize: number
    }

    /** 后端统一分页响应结构（对齐 PageResult<T>） */
    interface PaginatedResponse<T = any> {
      pageNum: number
      pageSize: number
      total: number
      records: T[]
    }
  }

  /** 认证类型 */
  namespace Auth {
    /** 管理员登录参数 */
    interface LoginParams {
      username: string
      password: string
    }

    /** 管理员登录响应 */
    interface LoginResponse {
      token: string
      refreshToken?: string
    }

    /** 当前登录管理员信息 */
    interface UserInfo {
      userId: string
      userName: string
      email?: string
      avatar?: string
      roles: string[]
      buttons: string[]
    }
  }

  /** 系统管理类型（角色页作为 useTable 参考范本） */
  namespace SystemManage {
    /** 角色分页列表 */
    type RoleList = Api.Common.PaginatedResponse<RoleListItem>

    /** 角色列表项 */
    interface RoleListItem {
      roleId: string
      roleName: string
      roleCode: string
      description: string
      enabled: boolean
      createTime: string
    }

    /** 角色分页查询参数 */
    type RoleSearchParams = Partial<
      Pick<RoleListItem, 'roleId' | 'roleName' | 'roleCode' | 'description' | 'enabled'> &
        Api.Common.CommonSearchParams & {
          startTime: string | null
          endTime: string | null
        }
    >
  }
}
