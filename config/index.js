'use strict'
// Template version: 1.3.1
// see http://vuejs-templates.github.io/webpack for documentation.

const path = require('path')

module.exports = {
  dev: {

    // Paths
    assetsSubDirectory: 'static',
    assetsPublicPath: '/',
    proxyTable: {   //       '/ding/pack': {   https://api-v2.sensor-smart.cn:29028/ddinguic/index.html
      '/ding/pack': {
        // target:'https://api-v2.sensor-smart.cn:22027/ding/pack',
        // target:'https://api-v2.sensor-smart.cn:22027/ss-proxy/p22027',
        // target:'http://192.168.2.139:29027/ss-proxy/p29021',
        target:'https://api-v2.sensor-smart.cn:22027/ss-proxy/p35001',
        // target:'http://192.168.67.62:35001/',
        changeOrigin:true, // 在本地会创建一个虚拟服务端，然后发送请求的数据，并同时接收请求的数据，这样服务端和服务端进行数据的交互就不会有跨域问题
        pathRewrite:{  // 路径重写，
          '^/': ''  // 替换 target 中的请求地址，也就是说以后你在请求 http://api.douban.com/v2/XXXXX这个地址的时候直接写成/api即可。
        },
        logLevel: 'debug'  // 添加调试日志
        // pathRewrite: {
        //   '^/ding/pack': '' // 请求路径中去掉 '/ss-proxy'
        // }
      },
      '/api/tingwu': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        bypass: function(req, res, proxyOptions) {
          console.log('[Proxy] 请求路径:', req.path);
          console.log('[Proxy] 目标地址:', proxyOptions.target);
        },
        logLevel: 'debug'
      },
      // // 添加 SS 监控平台代理
      // '/api/ssmonitor': {
      //   target: 'https://www.sensor-smart.com',
      //   changeOrigin: true,
      //   pathRewrite: {
      //     '^/api/ssmonitor': '/ssmonitor'
      //   },
      //   logLevel: 'debug'
      // },
      // // 添加 3D 仿真平台代理
      // '/api/ss3dsimulation': {
      //   target: 'https://www.sensor-smart.com',
      //   changeOrigin: true,
      //   pathRewrite: {
      //     '^/api/ss3dsimulation': '/ss3dsimulation'
      //   },
      //   logLevel: 'debug'
      // }
    },
    // Various Dev Server settings
    // host: 'localhost', // can be overwritten by process.env.HOST
    host: '192.168.67.54',
    port: 35001,
    autoOpenBrowser: true,
    errorOverlay: true,
    notifyOnErrors: true,
    poll: false,

    /**
     * Source Maps
     */
    // https://webpack.js.org/configuration/devtool/#development
    devtool: 'cheap-module-eval-source-map',
    // If you have problems debugging vue-files in devtools,
    // set this to false - it *may* help
    // https://vue-loader.vuejs.org/en/options.html#cachebusting
    cacheBusting: true,
    cssSourceMap: true
  },

  build: {
    // Template for index.html
    index: path.resolve(__dirname, '../dist/index.html'),

    // Paths
    assetsRoot: path.resolve(__dirname, '../dist'),
    // assetsSubDirectory: 'static',
    assetsSubDirectory: '',
    assetsPublicPath: '/sensor/meeting/',

    /**
     * Source Maps
     */

    productionSourceMap: true,
    // https://webpack.js.org/configuration/devtool/#production
    devtool: '#source-map',

    // Gzip off by default as many popular static hosts such as
    // Surge or Netlify already gzip all static assets for you.
    // Before setting to `true`, make sure to:
    // npm install --save-dev compression-webpack-plugin
    productionGzip: false,
    productionGzipExtensions: ['js', 'css'],

    // Run the build command with an extra argument to
    // View the bundle analyzer report after build finishes:
    // `npm run build --report`
    // Set to `true` or `false` to always turn it on or off
    bundleAnalyzerReport: process.env.npm_config_report
  }
}
