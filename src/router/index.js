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
    },{
      path: '/v2/:meetingId',
      name: 'VideoMeeting2',
      component: () => import('@/views/meeting2/VideoMeeting2.vue'),
      meta: { title: '面试会议' }
    },{
      path: '/v3/:meetingId',
      name: 'VideoMeeting3',
      component: () => import('@/views/meeting3/VideoMeeting3.vue'),
      meta: { title: 'AI会议_TongYi' }
    },{
      path: '/v4/:meetingId',
      name: 'VideoMeeting4',
      component: () => import('@/views/meeting4/VideoMeeting4.vue'),
      meta: { title: 'AI会议_LiveKit' }
    },{
      path: '/v5/:meetingId',
      name: 'VideoMeeting5',
      component: () => import('@/views/meeting5/VideoMeeting5.vue'),
      meta: { title: 'AI会议_LiveKitCloud' }
    },
  ]
})

router.beforeEach((to, from, next) => {
  const title = to.meta.title || '视频会议'
  document.title = title
  next()
})

export default router
