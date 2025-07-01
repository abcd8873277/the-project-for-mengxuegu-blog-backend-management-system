<template>
  <section class="app-main">
    <transition name="fade-transform" mode="out-in">
      <!-- <router-view :key="key" /> -->
      <!-- 在Vue中如何给router-view设置key值： -->
      <!-- 1.key的作用 -->
      <!-- 由于“Vue”会复用相同组件, 所以当同一个组件不同路由发生跳转时将不再执行“created”、“mounted”之类的钩子函数。设置key之后会在虚拟DOM阶段比对跳转前后的key值,如果不同则重新销毁重建页面 -->
      <!-- 2.key属性值为“$route.path” -->
      <!-- “keep-alive”标签的作用：它是“vue”内置的一个组件，而这个组件的作用就是能够缓存不活动的组件。我们知道：在一般情况下，组件被切换的时候，默认会被销毁。而如果有需求，需要在某个组件被切换后使它不被销毁，而是保存之前的状态，那么就可以利用“keep-alive”标签来实现 -->
      <!-- “keep-alive”标签的属性包括“include”和“exclude”。当“include”的值为“字符串”或者“正则表达式”时，“name”对应的被匹配到的组件会被缓存；当“exclude”的值为“字符串”或者“正则表达式”时，“name”对应的被匹配到的组件不会被缓存↓ -->
      <!-- <keep-alive include='name'> -->
        <!-- <router-view/> -->
      <!-- </keep-alive> -->
      <!-- <keep-alive exclude='name'> -->
        <!-- <router-view/> -->
      <!-- </keep-alive> -->
      <keep-alive :include="cachedViews">
        <router-view :key="key" />
      </keep-alive>
    </transition>
  </section>
</template>

<script>
export default {
  name: 'AppMain',
  computed: {
    cachedViews() {
      return this.$store.state.tagsView.cachedViews
    },
    key() {
      return this.$route.path
    }
  }
}
</script>

<style lang="scss" scoped>
.app-main {
  /*50 = navbar  */
  min-height: calc(100vh - 50px);
  width: 100%;
  position: relative;
  overflow: hidden;
}
.fixed-header+.app-main {
  padding-top: 50px;
}
.hasTagsView {
  .app-main {
    /* 84 = navbar + tags-view = 50 + 34 */
    min-height: calc(100vh - 84px);
  }

  .fixed-header+.app-main {
    padding-top: 84px;
  }
}
</style>

<style lang="scss">
// fix css style bug in open el-dialog
.el-popup-parent--hidden {
  .fixed-header {
    padding-right: 15px;
  }
}
</style>
