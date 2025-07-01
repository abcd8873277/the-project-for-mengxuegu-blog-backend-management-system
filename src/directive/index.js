// 本JS文件的作用是“引入所有要注册的全局指令”
import permission from './permission'
export default (Vue) => {
    // 注：此处第一个参数是指令名，在使用该指令名（引用该指令）时需要加“v-”前缀，但在命名时不能加该前缀↓
    Vue.directive('permission',permission)
}