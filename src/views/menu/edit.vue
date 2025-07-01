<template>
    <el-dialog :title="title" center :visible.sync="dialogVisible" width="500px" :before-close="handleClose">
        <!-- 注意：“status-icon”属性的作用是“为输入框添加表示校验结果的反馈图标”↓ -->
        <el-form :rules="rules" ref="formData" :model="formData" label-width="100px" label-position="right" style="width:400px" status-icon>
            <el-form-item label="类型：" prop="type">
                <el-radio-group v-model="formData.type" style="margin-left:55px">
                    <el-radio :label="1">目录</el-radio>
                    <el-radio :label="2">菜单</el-radio>
                    <el-radio :label="3" v-if="formData.parentId !== 0">按钮</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item label="名称：" prop="name">
                <el-input v-model="formData.name"></el-input>
            </el-form-item>
            <el-form-item label="权限标识：" prop="code">
                <el-input v-model="formData.code"></el-input>
            </el-form-item>
            <el-form-item label="请求地址：" prop="url" v-if="formData.type != 3">
                <el-input v-model="formData.url"></el-input>
            </el-form-item>
            <el-form-item label="图标：" prop="icon" v-if="formData.type != 3">
                <el-input v-model="formData.icon"></el-input>
            </el-form-item>
            <el-form-item label="排序：" prop="sort">
                <el-input-number v-model="formData.sort" :min="1" :max="10000" style="width:300px"></el-input-number>
            </el-form-item>
            <el-form-item label="备注：" prop="remark">
                <el-input type="textarea" v-model="formData.remark"></el-input>
            </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer" style="margin-left: 0px;">
            <el-button type="primary" @click="submitForm('formData')" size="mini">确 定</el-button>
            <el-button @click="handleClose" size="mini">取 消</el-button>
        </span>
    </el-dialog>
</template>
<script>
import api from '@/api/menu'
export default {
    props:{
        title:{ // ←左边这项表示“弹出的对话框的标题”
            type:String,
            default:'',
        },
        dialogVisible:{ // ←左边这项被用来控制是否弹出对话框。取值为“true”时弹出对话框。
            type:Boolean,
            default:false,
        },
        formData:{ // ←左边这项表示“提交的表单数据”
            type:Object,
            default:{}
        },
        remoteClose:Function // ←左边这项被用来关闭对话框
    },
    data() {
        return {
            rules:{
                type:[
                    {required:true,message:'请选择类型',trigger:'change'},
                ],
                name:[
                    {required:true,message:'请输入菜单名称',trigger:'blur'},
                ],
                code:[
                    {required:true,message:'请输入权限标识',trigger:'blur'},
                ],
            }
        }
    },
    methods: {
        // 提交表单数据
        submitForm(formName){
            this.$refs[formName].validate((valid) => {
                if (valid) {
                    // alert('submit!');
                   /*  this.$message({
                        message:'成功提交表单！',
                        type:'success',
                        center:true
                    }) */
                    // 校验通过，提交表单数据
                    // 判断新增的项目的类型是否为按钮，如果是按钮，则不提交表单中的“请求地址”和“图标”这两项属性，而是将这两项属性的值设置为空值“null”
                    if (this.formData.type === 3) {
                        this.formData.url = ''
                        this.formData.icon = ''
                    }
                    // 提交数据
                    this.submitData()
                } else {
                    this.$message({
                        message:'提交表单失败（表单验证未通过）',
                        type:'error',
                        center:true
                    })
                    console.log('提交表单失败（表单验证未通过）');
                    return false;
                }
            });
        },
        async submitData(){ // ←注意：左边这项是“ES6”中的新语法，当加上“async”和“await”时，该方法返回当前响应的数据。
            let response = null
            if (this.formData.id) {
                // 编辑
                response = await api.update(this.formData)
            } else {
                // 新增
                response = await api.add(this.formData)
            }
            if (response.code === 20000) {
                this.$message({
                        message:'提交表单成功',
                        type:'success',
                        center:true
                    })
                    // 关闭对话框
                    this.handleClose()
            } else {
                    this.$message({
                        message:'提交表单失败（网络原因）',
                        type:'error',
                        center:true
                    })
                    console.log('提交表单失败（网络原因）');
                    return false;
                }
        },
        // 1.“handleClose”表示“关闭对话框”；2.“done”虽然是一个被传入的对象，但在此处既可以接收也可以不接收（因为该参数在此处没什么用）↓
        handleClose(done){
            this.$refs['formData'].resetFields()
            // this.dialogVisible = false ←左边这种写法是错误的，因为“dialogVisible”在这个组件中是使用“props”选项接收的从其父组件中被传递过来的属性，所以在作为子组件的这个组件中不能直接修改其值。
            this.remoteClose() // ←左边这项表示通过触发名为“remoteClose”的事件函数来关闭对话框
        },
    },
}
</script>
<style lang="scss" scoped>
    div{::v-deep.el-form-item__error{white-space: pre;top: 28px;left: 82.5px;}}
</style>