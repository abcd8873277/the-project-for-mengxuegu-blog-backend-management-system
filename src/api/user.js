import request from '@/utils/request'

export function login(data) {
  return request({
    url: '/vue-admin-template/user/login',
    method: 'post',
    data
  })
}

export function getInfo(token) {
  return request({
    url: '/vue-admin-template/user/info',
    method: 'get',
    params: { token }
  })
}

export function logout() {
  return request({
    url: '/vue-admin-template/user/logout',
    method: 'post'
  })
}
// 条件分页查询用户列表
export function getList(query,current = 1,size = 20) {
  return request({
    url:'/system/user/search',
    method:'post',
    data:{...query,current,size}
  })
}
// 新增用户
export function add(data) {
  return request({
    url:'/system/user',
    method:'post',
    data // ←注：左边这项相当于ES5中的“data:data”
  })
}
// 查询用户信息
export function getById(id) {
  return request ({
    url:`/system/user/${id}`,
    method:'get',
  })
}
// 更新用户信息
export function update(data) {
  return request ({
    url:'/system/user',
    method:'put',
    data // ←注：左边这项相当于ES5中的“data:data”
  })
}
// 删除用户
export function deleteById(id) {
  return request ({
    url:`/system/user/${id}`,
    method:'delete',
  })
}
// 查询用户所拥有的角色ID
export function getRoleIdsByUserId(id) {
  return request ({
    url:`/system/user/${id}/role/ids`,
    method:'get'
  })
}
// 保存用户拥有的角色
export function saveUserRole(id,checkedRoleIds) {
  return request ({
    url:`/system/user/${id}/role/save`,
    method:'post',
    data:checkedRoleIds
  })
}
// 修改并提交新密码
export function updatePassword(data) {
  return request ({
    url:'/system/user/password',
    method:'put',
    data // ←注：左边这项相当于ES5中的“data:data”
  })
}
// 查询当前登录用户所拥有的菜单和按钮权限
export function getMenuAndButtonList(userId) {
  return request ({
    url:`/system/menu/user/${userId}`,
    method:'get',
  })
}