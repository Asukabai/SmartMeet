import axios from 'axios'

const systemConfigure = {
  isDebugMode: false,
  serverr802: "https://api-v2.sensor-smart.cn:22027/ding/pack",
  serverrUrl: "/ss-proxy/p35001"
}

const isProduction = process.env.NODE_ENV === 'production';
const baseURL = isProduction ? systemConfigure.serverrUrl : '/ding/pack';

console.log('运行环境:', isProduction ? 'production' : 'development');
console.log('使用的baseURL:', baseURL);

export const key_VideoMeetingTokenPrefix = "sensor_VideoMeetingToken_"
export const key_VideoMeetingTokenTSPrefix = "sensor_VideoMeetingTokenTS_"

export function setNewVideoMeetingToken(meetingId, newToken) {
  const key = key_VideoMeetingTokenPrefix + meetingId
  const tsKey = key_VideoMeetingTokenTSPrefix + meetingId
  let tsNow = GetTSSecond()
  localStorage.setItem(tsKey, tsNow)
  localStorage.setItem(key, newToken)
}

export function isVideoMeetingTokenValid(meetingId) {
  if (!meetingId) {
    return false
  }
  const key = key_VideoMeetingTokenPrefix + meetingId
  const tsKey = key_VideoMeetingTokenTSPrefix + meetingId
  
  let userToken = localStorage.getItem(key)
  if (!userToken) {
    return false
  }

  let tokenTS = localStorage.getItem(tsKey);
  if (tokenTS) {
    let tsLast = parseInt(tokenTS);
    let tsNow = GetTSSecond();
    let tsValid = tsNow - tsLast;
    const TOKEN_EXPIRY = 3 * 60 * 60;
    if (tsValid < TOKEN_EXPIRY) {
      return true
    }
  }
  return false
}

export function getValidVideoMeetingToken(meetingId) {
  if (!meetingId) {
    return null
  }
  if (isVideoMeetingTokenValid(meetingId)) {
    const key = key_VideoMeetingTokenPrefix + meetingId
    return localStorage.getItem(key)
  }
  return null
}

let reqID = 1

function getReqID() {
  reqID = reqID + 1
  return reqID
}

export function PostDataMeetingWithToken (postUrlName, data, token, isJson, callSuccess, callFail) {
  let postPack = {
    reqID: getReqID(),
    method: postUrlName,
    sender: "",
    sendee: "",
    token: token || "",
    reqData: data
  }
  let dataType = isJson ? "application/json" : "multipart/form-data"
  let postJson = JSON.stringify(postPack)

  console.log('[PostDataMeetingWithToken] 发送请求:', {
    baseURL: baseURL,
    method: postUrlName,
    postPack: postPack
  });

  axios.post(baseURL, postJson, {
    headers: {
      "content-type": dataType
    }
  })
    .then(function (response) {
      console.log('[PostDataMeetingWithToken] 响应:', response.data);
      if (systemConfigure.isDebugMode) {
        alert('responseJson: ' + JSON.stringify(response.data));
      }
      const errorCodeMap = {
        0: "空响应",
        1: "正常",
        "-100001": "未找到设备",
        "-100002": "参数错误",
        "-100003": "不支持该指令",
        "-100004": "超时",
        "-100005": "类型不符",
        "-100007": "取消操作",
        "-100008": "设备忙",
        "-100009": "设备出错",
        "-100102": "断线",
        "-100100": "未找到文本",
        "-100101": "未找到文件",
        "-100201": "手动退出",
        "-100202": "手动重启",
        "-100701": "测试失败",
        "-100302": "设置失败",
        "2": "D90已拆除",
        "-403": "没有接口权限，请联系管理员开通",
        "-404": "未找到",
        "-601": "未知错误"
      };

      if (response.data.result == 1) {
        console.log('responseJson  1 : ' + JSON.stringify(response.data.respData));
        callSuccess(response.data.respData)
      } else if (callFail) {
        const errorMsg = errorCodeMap[response.data.result] || response.data.msg ;
        console.log(response.data);
        callFail(errorMsg)
      }
    })
    .catch(function (error) {
      console.log('[PostDataMeetingWithToken] 请求失败:', error);
      if (callFail) {
        callFail(error)
      }
    });
}

export function PostDataUrlMeeting (postUrlName, data, isJson, callSuccess, callFail, onTokenExpired, meetingId) {
  let userToken = meetingId ? getValidVideoMeetingToken(meetingId) : null
  if (!userToken) {
    if (onTokenExpired) {
      onTokenExpired()
      return
    }
    userToken = ""
  }
  let postPack = {
    reqID: getReqID(),
    method: postUrlName,
    sender: "",
    sendee: "",
    token: userToken,
    reqData: data
  }
  let dataType = isJson ? "application/json" : "multipart/form-data"
  let postJson = JSON.stringify(postPack)

  axios.post(baseURL, postJson, {
    headers: {
      "content-type": dataType
    }
  })
    .then(function (response) {
      if (systemConfigure.isDebugMode) {
        alert('responseJson: ' + JSON.stringify(response.data));
      }
      const errorCodeMap = {
        0: "空响应",
        1: "正常",
        "-100001": "未找到设备",
        "-100002": "参数错误",
        "-100003": "不支持该指令",
        "-100004": "超时",
        "-100005": "类型不符",
        "-100007": "取消操作",
        "-100008": "设备忙",
        "-100009": "设备出错",
        "-100102": "断线",
        "-100100": "未找到文本",
        "-100101": "未找到文件",
        "-100201": "手动退出",
        "-100202": "手动重启",
        "-100701": "测试失败",
        "-100302": "设置失败",
        "2": "D90已拆除",
        "-403": "没有接口权限，请联系管理员开通",
        "-404": "未找到",
        "-601": "未知错误"
      };

      if (response.data.result == 1) {
        console.log('responseJson  1 : ' + JSON.stringify(response.data.respData));
        callSuccess(response.data.respData)
      } else if (callFail) {
        const errorMsg = errorCodeMap[response.data.result] || response.data.msg ;
        console.log(response.data);
        callFail(errorMsg)
      }
    })
    .catch(function (error) {
      console.log(error);
      if (callFail) {
        callFail(error)
      }
    });
}

export function PostDataUrl(postUrlName, data, isJson, callSuccess, callFail) {
  let userToken = ""
  let postPack = {
    reqID: getReqID(),
    method: postUrlName,
    sender: "",
    sendee: "",
    token: userToken,
    reqData: data
  }
  let dataType = isJson ? "application/json" : "multipart/form-data"
  let postJson = JSON.stringify(postPack)

  axios.post(baseURL, postJson, {
    headers: {
      "content-type": dataType
    }
  })
    .then(function (response) {
      if (systemConfigure.isDebugMode) {
        alert('responseJson: ' + JSON.stringify(response.data));
      }
      const errorCodeMap = {
        0: "空响应",
        1: "正常",
        "-100001": "未找到设备",
        "-100002": "参数错误",
        "-100003": "不支持该指令",
        "-100004": "超时",
        "-100005": "类型不符",
        "-100007": "取消操作",
        "-100008": "设备忙",
        "-100009": "设备出错",
        "-100102": "断线",
        "-100100": "未找到文本",
        "-100101": "未找到文件",
        "-100201": "手动退出",
        "-100202": "手动重启",
        "-100701": "测试失败",
        "-100302": "设置失败",
        "2": "D90已拆除",
        "-403": "没有接口权限，请联系管理员开通",
        "-404": "未找到",
        "-601": "未知错误"
      };

      if (response.data.result == 1) {
        console.log('responseJson  1 : ' + JSON.stringify(response.data.respData));
        callSuccess(response.data.respData)
      } else if (callFail) {
        const errorMsg = errorCodeMap[response.data.result] || response.data.msg ;
        console.log(response.data);
        callFail(errorMsg)
      }
    })
    .catch(function (error) {
      console.log(error);
      if (callFail) {
        callFail(error)
      }
    });
}

export function PostDataUrlPage(postUrlName, data, isJson, callSuccess, callFail) {
  let userToken = ""
  let postPack = {
    reqID: getReqID(),
    method: postUrlName,
    sender: "",
    sendee: "",
    token: userToken,
    reqData: data
  }
  let dataType = isJson ? "application/json" : "multipart/form-data"
  let postJson = JSON.stringify(postPack)

  console.log('[PostDataUrlPage] 请求详情:', {
    reqID: postPack.reqID,
    method: postUrlName,
    data: data,
    timestamp: new Date().toISOString()
  });

  axios.post(baseURL, postJson, {
    headers: {
      "content-type": dataType
    },
    timeout: 30000
  })
    .then(function (response) {
      console.log('[PostDataUrlPage] 响应详情:', {
        reqID: postPack.reqID,
        method: postUrlName,
        result: response.data && response.data.result,
        timestamp: new Date().toISOString()
      });

      if (systemConfigure.isDebugMode) {
        alert('responseJson: ' + JSON.stringify(response.data));
      }

      if (!response.data) {
        console.error('[PostDataUrlPage] 响应数据为空:', { reqID: postPack.reqID, method: postUrlName });
        if (callFail) {
          callFail('服务器响应为空');
        }
        return;
      }

      const errorCodeMap = {
        0: "空响应",
        1: "正常",
        "-100001": "未找到设备",
        "-100002": "参数错误",
        "-100003": "不支持该指令",
        "-100004": "超时",
        "-100005": "类型不符",
        "-100007": "取消操作",
        "-100008": "设备忙",
        "-100009": "设备出错",
        "-100102": "断线",
        "-100100": "未找到文本",
        "-100101": "未找到文件",
        "-100201": "手动退出",
        "-100202": "手动重启",
        "-100701": "测试失败",
        "-100302": "设置失败",
        "2": "D90已拆除",
        "-403": "没有接口权限，请联系管理员开通",
        "-404": "未找到",
        "-601": "未知错误"
      };

      if (response.data.result == 1) {
        console.log('responseJson  1 : ' + JSON.stringify(response.data.respData));
        callSuccess(response.data.respData)
      } else if (callFail) {
        const errorCode = response.data.result;
        const errorMsg = errorCodeMap[errorCode] || response.data.msg || '服务器处理失败';
        console.error('[PostDataUrlPage] 请求失败:', { 
          reqID: postPack.reqID, 
          method: postUrlName,
          result: errorCode,
          message: errorMsg 
        });
        callFail(errorMsg)
      }
    })
    .catch(function (error) {
      console.error('[PostDataUrlPage] 请求异常:', {
        reqID: postPack.reqID,
        method: postUrlName,
        error: error,
        errorMessage: error && error.message,
        timestamp: new Date().toISOString()
      });
      if (callFail) {
        const errorMsg = (error && error.message) || '网络请求失败';
        callFail(errorMsg)
      }
    });
}

export const key_MeetingConfigPrefix = "sensor_MeetingConfig_"
export const key_MeetingConfigTSPrefix = "sensor_MeetingConfigTS_"
export const MEETING_CONFIG_EXPIRE_HOURS = 4

export function getMeetingConfigFromCache(meetingId) {
  const configKey = key_MeetingConfigPrefix + meetingId
  const tsKey = key_MeetingConfigTSPrefix + meetingId
  
  const config = localStorage.getItem(configKey)
  const ts = localStorage.getItem(tsKey)
  
  if (!config || !ts) {
    return null
  }
  
  const tsLast = parseInt(ts)
  const tsNow = GetTSSecond()
  const tsValid = tsNow - tsLast
  const expireSeconds = MEETING_CONFIG_EXPIRE_HOURS * 60 * 60
  
  if (tsValid >= expireSeconds) {
    localStorage.removeItem(configKey)
    localStorage.removeItem(tsKey)
    return null
  }
  
  try {
    return JSON.parse(config)
  } catch (e) {
    localStorage.removeItem(configKey)
    localStorage.removeItem(tsKey)
    return null
  }
}

export function saveMeetingConfigToCache(meetingId, config) {
  const configKey = key_MeetingConfigPrefix + meetingId
  const tsKey = key_MeetingConfigTSPrefix + meetingId
  
  localStorage.setItem(configKey, JSON.stringify(config))
  localStorage.setItem(tsKey, GetTSSecond().toString())
}

export function isMeetingConfigExpired(meetingId) {
  const tsKey = key_MeetingConfigTSPrefix + meetingId
  const ts = localStorage.getItem(tsKey)
  
  if (!ts) {
    return false
  }
  
  const tsLast = parseInt(ts)
  const tsNow = GetTSSecond()
  const tsValid = tsNow - tsLast
  const expireSeconds = MEETING_CONFIG_EXPIRE_HOURS * 60 * 60
  
  return tsValid >= expireSeconds
}

export function GetTSSecond() {
  return parseInt(new Date().getTime() / 1000);
}

export default systemConfigure;
