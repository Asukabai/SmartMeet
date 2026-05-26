import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

const basePath = '/sensor/meeting/'

const router = new Router({
  mode: 'history',
  base: basePath,
  routes: [
    {
      path: '/v1/:meetingId',
      name: 'VideoMeeting',
      component: () => import('@/views/meeting/VideoMeeting.vue'),
      meta: { title: '视频会议' }
    }
  ]
})

router.beforeEach((to, from, next) => {
  const title = to.meta.title || '视频会议'
  document.title = title
  next()
})

export default router