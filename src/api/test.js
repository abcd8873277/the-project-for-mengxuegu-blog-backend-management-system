import request from '@/utils/request'

export default {
    test() {
        return request({ // ←实际上左边这项返回的是一个“Promise”对象（异步对象）
            url:'/test', // ←实际上左边这项在通过“axios”发送请求时是“/dev-api/test"
            method:'post',
            data:{
                "name":"刘思齐"
            }
        })
    }
}