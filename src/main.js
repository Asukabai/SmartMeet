import Vue from 'vue'
import App from './App'
import router from './router'

import './assets/css/reset.min.css'
import './assets/css/bootstrap.min.css'
import './assets/js/bootstrap.min'

import Vant from 'vant'
import 'vant/lib/index.css'

Vue.config.productionTip = false

Vue.use(Vant, {
  field: {
    adjustPosition: false
  },
  toast: {
    duration: 2000,
    position: 'bottom'
  },
  dialog: {
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  }
})

const app = new Vue({
  router,
  render: h => h(App)
}).$mount('#app')