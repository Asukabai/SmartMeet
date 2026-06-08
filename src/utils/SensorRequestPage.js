
import * as ssDing from '../utils/Dingding.js';

const SensorRequestPage = {
      // 获取库存信息表格数据(分页)
    InventoryItemGetFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemGetFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 库存信息添加(分页)
    InventoryItemAddFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemAddFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 库存信息更新/修改 (分页)
    InventoryItemUpdateFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemUpdateFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取库存操作信息更新/修改 (分页)
      InventoryTransactionGetFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryTransactionGetFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 添加库存操作信息更新/修改 (分页——出库，入库 操作)
      InventoryTransactionAddFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryTransactionAddFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 库存信息删除
      InventoryItemDeleteFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemDeleteFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 库存位置互换
      InventoryItemExchangeLocationFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemExchangeLocationFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 库存文件上传解析（EXCEL 批量）
      InventoryFileUploadAnalysisFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryFileUploadAnalysisFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 库存文件上传保存（EXCEL 批量）
      InventoryItemBatchAddFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemBatchAddFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 扫码获取库存信息(分页)
      InventoryItemByCodeFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemByCodeFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 按标签搜索库存
      InventorySearchByTagsFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventorySearchByTagsFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取库存所有标签及其使用次数
      InventoryGetCommonTagsFun(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryGetCommonTagsFun", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      MeetingInfoGetFunPage(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("MeetingInfoGetFunPage", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      Ding_GetMeetingToken(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("Ding_GetMeetingToken2", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取钉钉一次性密钥（携带token）
      Ding_GetOnceToken(param, callSuccess, callFail, meetingId) {
        let userToken = meetingId ? ssDing.getValidVideoMeetingToken(meetingId) : "";
        ssDing.PostDataMeetingWithToken("Ding_GetOnceToken", param, userToken, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 通过一次性密钥获取长时间token
      Ding_GetTokenByOnce(param, callSuccess, callFail) {
        ssDing.PostDataUrlMeeting("Ding_GetTokenByOnce", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取会议配置（不需要token，直接使用会议标识）
  Ding_GetMeetinConfigByOnce(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("Ding_GetMeetinConfigByOnce", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取面试会议配置（不需要token，直接使用会议标识）
      Ding_GetMianShiConfigByOnce(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("Ding_GetMianShiConfigByOnce", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 视频会议接口请求（带token过期回调）
      SensorRequestMeeting(methodName, param, callSuccess, callFail, onTokenExpired) {
        ssDing.PostDataUrlMeeting(methodName, param, true, respData => {
          callSuccess(respData);
        }, callFail, onTokenExpired);
      },
      // 获取项目信息
      ProjectInfoGetFunPage(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("ProjectInfoGetFunPage", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取个人创建或者负责的任务信息
      GetPersonTaskInfoFunPage(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("GetPersonTaskInfoFunPage", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取个人参与的任务信息
      GetTaskInfoWithMeFunPage(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("GetTaskInfoWithMeFunPage", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取当前人库存最后一次记录的库存信息（实现“导入上一篇记录”功能）
      InventoryItemLastGetFunWithPerson(param, callSuccess, callFail) {
        ssDing.PostDataUrlPage("InventoryItemLastGetFunWithPerson", param, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
  };

  export default SensorRequestPage;

