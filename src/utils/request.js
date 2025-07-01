import axios from 'axios'
import { MessageBox, Message } from 'element-ui'
import store from '@/store'
// import { getToken } from '@/utils/auth'
// 导入“cookie.js”工具
import {Key,PcCookie} from '@/utils/cookie'
// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  // withCredentials: true, // send cookies when cross-domain requests
  timeout: 5000 // request timeout
})

// request interceptor
service.interceptors.request.use(
  config => {
    // do something before request is sent
    // 从cookie中获取Token
    const accessToken = PcCookie.get(Key.accessTokenKey)
    if (accessToken) {
      // 被用于身份认证的“oauth2”协议要求我们在前端按如下方式带上请求头↓（注意：“'Bearer '”中的空格一定不能少，因为在此处需要用加号进行拼接。如果想省略空格和加号，则需要把单引号改为反单引号）
      // config.headers.Authorization = 'Bearer '
      // 在请求头中，key值是“Authorization”，而value值则是“Bearer xxxxxx”
      config.headers.Authorization = `Bearer ${accessToken}`
      // config.headers['X-Token'] = getToken()
      // config.headers['Authorization'] = `Bearer ${accessToken}` // X-Token = Authorization,getToken() = `Bearer ${accessToken}`
    }
    /* if (store.getters.token) {
      // let each request carry token
      // ['X-Token'] is a custom headers key
      // please modify it according to the actual situation
      config.headers['X-Token'] = getToken()
    } */
    return config
  },
  error => {
    // do something with request error
    console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response interceptor
service.interceptors.response.use(
  /**
   * If you want to get http information such as headers or status
   * Please return  response => response
  */

  /**
   * Determine the request status by custom code
   * Here is just an example
   * You can also judge the status by HTTP Status Code
   */
  response => {
    const res = response.data

    // if the custom code is not 20000, it is judged as an error.
    if (res.code !== 20000) {
      /* Message({
        message: res.message || 'Error',
        type: 'error',
        duration: 5 * 1000
      }) */

      // 50008: Illegal token; 50012: Other clients logged in; 50014: Token expired;
      if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
        // to re-login
        MessageBox.confirm('You have been logged out, you can cancel to stay on this page, or log in again', 'Confirm logout', {
          confirmButtonText: 'Re-Login',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(() => {
          store.dispatch('user/resetToken').then(() => {
            location.reload()
          })
        })
      }
      return Promise.reject(new Error(res.message || 'Error'))
    } else {
      return res
    }
  },
  error => {
    // console.log('err' + error) // for debug
    // 如果响应的状态码不是“401”，则直接提示信息
    if (error.response && error.response.status !== 401) {
      Message({
        message: error.message,
        type: 'error',
        duration: 5 * 1000
      })
      return Promise.reject(error)
    }
    // 如果响应的状态码是“401”（表示“未认证或访问令牌已过期”），则要通过刷新令牌获取新的认证信息
    let isLock = true // ←注：设置左边这一项的目的是为了防止重复发送刷新请求
    if (isLock && PcCookie.get(Key.refreshTokenKey)) {
      isLock = false // ←注：在发送刷新请求后要将此项设置为“false”
      // 跳转到认证中心客户端（即“单点登录系统”），实现刷新令牌的效果
      window.location.href = `${process.env.VUE_APP_AUTH_CENTER_URL}/refresh?redirectURL=${window.location.href}`
    }
    else {
      // 若没有刷新令牌，则跳转到认证中心客户端进行重新认证（即跳转到登录页面）
      window.location.href = `${process.env.VUE_APP_AUTH_CENTER_URL}?redirectURL=${window.location.href}`

    }
    return Promise.reject('令牌已过期，请重新认证')
  }
)

export default service
