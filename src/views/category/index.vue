<template>
    <!-- “class="app-container"”被用于使表格与左侧的导航菜单、顶部的标签栏和面包屑以及右侧的浏览器滚动条之间留有间隙↓ -->
    <div class="app-container">
        <el-form :inline="true" :model="query" size="mini">
            <el-form-item label="分类名称：">
                <!-- “trim()”方法被用于删除输入的字符串两端的空格↓ -->
                <el-input v-model.trim="query.name" placeholder="分类名称"></el-input>
            </el-form-item>
            <el-form-item label="状态：">
                <!-- “clearable”属性被用于“为该下拉框添加删除（清空）按钮，删除（清空）已选中的选项”；“filterable”属性被用于“为该下拉框添加搜索功能”↓ -->
                <el-select v-model="query.status" style="width:100px" placeholder="选择状态" clearable filterable>
                    <!-- 因为在此处“1”和“0”的数据类型是“数值”而非“字符串”，所以在获取数值时需要在“value”前加冒号进行数据绑定；若数据类型是“字符串”则不必加冒号↓ -->
                    <!-- <el-option label="禁用" :value="0"></el-option> -->
                    <!-- <el-option label="正常" :value="1"></el-option> -->
                    <el-option v-for="item in statusOptions" :key="item.code" :label="item.name" :value="item.code"></el-option>
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-button icon="el-icon-search" type="primary" @click="queryData">查询</el-button>
                <el-button icon="el-icon-refresh" @click="reload">重置</el-button>
                <el-button icon="el-icon-circle-plus-outline" type="primary" @click="openDialogAndAdd">新增</el-button>
            </el-form-item>
        </el-form>
        <!-- “stripe”被用于“让表格带斑马纹”↓ -->
        <el-table :data="list" :cell-style="rowStyle" align="center" stripe border style="width: 100%">
            <el-table-column type="index" align="center" label="序号" width="60"></el-table-column>
            <el-table-column prop="name" align="center" label="分类名称"></el-table-column>
            <el-table-column prop="sort" align="center" label="排序"></el-table-column>
            <el-table-column prop="remark" align="center" label="备注"></el-table-column>
            <el-table-column prop="status" align="center" label="状态">
                <template slot-scope="scope">
                    <!-- 注意：只有当“status”在此处的取值为“1”时，三元表达式才会取第一个值，表示“正常”↓ -->
                    <el-tag :type="scope.row.status | statusFilter">{{scope.row.status ? '正常' : '禁用'}}</el-tag>
                </template>
            </el-table-column>
            <el-table-column align="center" label="操作">
            <!-- “scope”代表当前行的对象，可以通过它来获取当前行的某个属性值↓ -->
                <template slot-scope="scope">
                    <el-button type="success" size="mini" @click="handleEdit(scope.row.id)">编辑</el-button>
                    <el-button type="danger" size="mini" @click="handleDelete(scope.row.id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="page.current" :page-sizes="[10, 20, 50]" :page-size="page.size" layout="total, sizes, prev, pager, next, jumper" :total="page.total"></el-pagination>
        <edit :title="edit.title" :dialogVisible="edit.visible" :formData="edit.formData" :remoteClose="remoteClose" />
    </div>
</template>

<script>
import api from '@/api/category'
import Edit from './edit'
const statusOptions = [
    {code:0,name:'禁用'},
    {code:1,name:'正常'}
]
export default {
    name: 'Category', // ←注意：左边这项的值要和路由表中配置的“name”的值保持一致
    components: {Edit}, // ←注意：左边这项相当于ES5中的“Edit:Edit”
    data() {
        return {
            list:[], // ←左边这项表示“列表数据”
            page:{ // ←左边这项表示“分页对象”
                current:1, // ←左边这项表示“当前页码”
                size:20 // ←左边这项表示“每页显示的条数”
            },
            query:{}, // ←左边这项表示“查询条件”
            total:0, // ←左边这项表示“总记录数”
            statusOptions, // ←左边这项表示“状态下拉框数组”。这种写法相当于“ES5”中的“statusOptions:statusOptions”
            edit:{ // 注意：左边这项表示“子组件引用的属性对象”
                title:'',
                visible:false,
                formData:{}
            }
        }
    },
    created() {
        this.fetchData()
    },
    methods: {
        fetchData(){
            api.getList(this.query,this.page.current,this.page.size).then(response => {
                console.log('response',response)
                // 列表数据
                this.list = response.data.records
                this.page.total = response.data.total
            })
        },
        // “value”表示“切换之后每页显示的条数”↓
        handleSizeChange(value){
            this.page.size = value
            this.fetchData()
        },
        // 当页码改变后触发此方法，“value”表示“当前点击或输入的（即改变后的）那个页码”↓
        handleCurrentChange(value){
            this.page.current = value
            this.fetchData()
        },
        // 条件查询
        queryData(){
            // 将页码变为“第1页”
            this.page.current = 1
            this.fetchData()
        },
        // 重置
        reload(){
            this.query = {}, // ←左边这一项表示“向‘this.query’传递空对象”
            this.fetchData()
        },
        // 打开“新增”对话框
        openDialogAndAdd(){
            this.edit.visible = true
            this.edit.title = '新增'
        },
        // 子组件会触发此事件来关闭对话框
        remoteClose(){
            this.edit.formData = {}
            this.edit.visible = false
            this.fetchData() // ←注：如果关闭对话框后不想或无需刷新列表数据，则无需调用左边的这个方法
        },
        handleEdit(id){
            // console.log('编辑',id)
            // 通过ID查询详情
            api.getById(id).then(response => {
                if (response.code === 20000) {
                    // 将查询到的详情数据传递过来
                    this.edit.formData = response.data
                    this.edit.title = '编辑'
                    this.edit.visible = true
                } else {
                    
                }
            })
        },
        handleDelete(id){
            console.log('删除',id)
            this.$confirm('确认删除这条记录吗?', '提示', { // 技巧：按组合键“Shift+Tab”会让代码向左缩进
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                center: true
            }).then(() => {
                // 发送删除请求
                api.deleteById(id).then(response => {
                    // 处理响应结果
                    this.$message({
                        type: response.code === 20000 ? 'success' : 'error',
                        message: response.message,
                        center:true,
                    });
                })
                // 刷新列表数据
                this.fetchData()
            }).catch(() => {
                // 点击“取消”按钮，取消删除。此处无需做任何逻辑处理（即“不用理会”，因为浏览器会自动关闭消息提示框）          
            });
        },
        rowStyle(){
            return "text-align:center";
        },
    },
    filters: {
        statusFilter(status){
            // “0”表示状态为“禁用”，而“1”则表示状态为“正常”↓
            const statusMap = {0:'danger',1:'success'}
            console.log('statusMap[status]',statusMap[status])
            return statusMap[status] // ←注：左边这项是ES6中的新语法，其含义是： “‘return 对象名[被传入的键名]’将返回该对象中该键名对应的键值”（在此处即当“status”=“0”时返回“danger”，当“status”=“1”时返回“success”）
        }
    }
}
</script>

<style lang="scss" scoped>
    div{::v-deep.el-input__inner{text-align: center;}}
    .el-pagination , .el-select-dropdown__item {text-align: center;}
    div{::v-deep.el-textarea__inner{text-align: center;}}
</style>