'use strict'
const merge = require('webpack-merge')
const prodEnv = require('./prod.env')

module.exports = merge(prodEnv, {
  NODE_ENV: '"development"',
  API_ROOT: '"http://192.168.65.54:8080"',
  VUE_APP_TINGWU_API_URL: '"http://192.168.67.54:8080/api/tingwu"'
})

