import request from '@/utils/request'
export default {
    // 上传图片（注：括号中的“data”是“上传的图片数据”，它是一个对象，图片数据被封装到了这个对象中。其默认值是一个空对象，既可以给（指“赋值空对象”），也可以不给（指“不赋值空对象”））↓
    uploadImg(data = {}){
        return request({
            url:'/article/file/upload',
            method:'post',
            data // ←注：左边这项相当于ES5中的“data:data”
        })
    },
    // 删除图片
    deleteImg(imageUrl){
        return request({
            url:'/article/file/delete',
            method:'delete',
            params:{'fileUrl':imageUrl}
        })
    },
}