import router from './router'
import store from './store'
import { Message } from 'element-ui'
import NProgress from 'nprogress' // progress bar（页面顶部的加载进度条）
import 'nprogress/nprogress.css' // progress bar style
import { getToken } from '@/utils/auth' // get token from cookie
import getPageTitle from '@/utils/get-page-title'
// 导入“cookie.js”工具
import {Key,PcCookie} from '@/utils/cookie'
NProgress.configure({ showSpinner: false }) // NProgress Configuration

const whiteList = ['/login'] // no redirect whitelist（白名单）
/* 
 * 1.从“cookie”中获取Token（导入“coockie.js”）
 * 2.如果有“Token”，并且用户访问的路由是“/login”，则跳转到首页；如果用户访问的是其它路由地址，则先从cookie中获取用户信息，然后再跳转到目标路由
 * 3.如果没有“Token”，则从白名单中查看是否包含了目标路由地址。如果已包含，则直接放行；如果未包含，则跳转到登录页面
 */
router.beforeEach(async(to, from, next) => {
  // start progress bar
  NProgress.start()

  // set page title
  document.title = getPageTitle(to.meta.title)

  // determine whether the user has logged in
  // const hasToken = getToken()
  // 从cookie中获取访问令牌
  const hasToken = PcCookie.get(Key.accessTokenKey)

  if (hasToken) {
    if (to.path === '/login') {
      // if is logged in, redirect to the home page
      next({ path: '/' })
      NProgress.done()
    } else {
      // const hasGetUserInfo = store.getters.name
      // 从cookie中获取用户信息
      const hasGetUserInfo = PcCookie.get(Key.userInfoKey)
      if (hasGetUserInfo) {
        // 如果有用户信息，则通过用户ID来获取当前用户所拥有的菜单和按钮权限
        if(store.getters.init === false){
          // 若“store.getters.init === false”，则说明还未查询用户所拥有的权限信息，下面则触发action来进行查询
          store.dispatch('menu/GetUserMenuAndButton').then(() => {
            // “{...to,replace:true}”表示“把目标路由对象‘to’用扩展运算符‘…’解散（即解构出该路由对象内部所有的属性），然后与新属性‘replace:true’组合成一个新的对象(其中‘replace:true’表示‘不会留下历史记录’)”（因此下面这行代码的意思是“继续访问目标路由且不会留下历史记录”）↓
            next({...to,replace:true})
          }).catch(error => {
            Message({message:'获取用户权限信息失败',type:'error',center:true})
          })
        }
        else{
          // 跳转到目标路由
          next()
        }
      } else {
        // 若没有用户信息，则没有登录，则跳转到登录页（登录认证客户端）
        /* try {
          // get user info
          await store.dispatch('user/getInfo')

          next()
        } catch (error) {
          // remove token and go to login page to re-login
          await store.dispatch('user/resetToken')
          Message.error(error || 'Has Error')
          next(`/login?redirect=${to.path}`)
          NProgress.done()
        } */
        // window.location.href = `http://localhost:7000/?redirectURL=${window.location.href}` // ←注：左边这项中的“http:”和端口号“7000”后面的“/”在此处可省略（因为即使在此处加了，在浏览器中也会被自动去除）
        window.location.href = `${process.env.VUE_APP_AUTH_CENTER_URL}?redirectURL=${window.location.href}`
      }
    }
  } else {
    /* has no token*/
    /* 注意：1.indexOf()方法可返回某个指定的字符串值在字符串中首次出现的位置。
    如果没有找到匹配的字符串则返回-1。
    2.indexOf()方法区分大小写。 */
    if (whiteList.indexOf(to.path) !== -1) {
      // in the free login whitelist, go directly
      next()
    } else {
      // other pages that do not have permission to access are redirected to the login page.
      // next(`/login?redirect=${to.path}`)
      // window.location.href = `http://localhost:7000/?redirectURL=${window.location.href}` // ←注：左边这项中的“http:”和端口号“7000”后面的“/”在此处可省略（因为即使在此处加了，在浏览器中也会被自动去除）
      window.location.href = `${process.env.VUE_APP_AUTH_CENTER_URL}?redirectURL=${window.location.href}`
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  // finish progress bar
  NProgress.done()
})
