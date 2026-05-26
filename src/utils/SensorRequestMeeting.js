
import * as ssDing from '../utils/Dingding.js';

const SensorRequestMeeting = {
    /**
     * 获取会议信息
     * @param param
     * @param callSuccess
     * @param callFail
     */
      // 获取人员信息（包含部门等信息）
      PersonGetFunMeeting(param, callSuccess, callFail, onTokenExpired, meetingId) {
        const userToken = meetingId ? ssDing.getValidVideoMeetingToken(meetingId) : "";
        ssDing.PostDataMeetingWithToken("PersonGetFun", param, userToken, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      MeetingInfoGetFunPage(param, callSuccess, callFail, meetingId) {
        const userToken = meetingId ? ssDing.getValidVideoMeetingToken(meetingId) : "";
        ssDing.PostDataMeetingWithToken("MeetingInfoGetFunPage", param, userToken, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
      // 获取用户列表（带token）
      Talk_GetUserList(param, callSuccess, callFail, meetingId) {
        const userToken = meetingId ? ssDing.getValidVideoMeetingToken(meetingId) : "";
        ssDing.PostDataMeetingWithToken("Talk_GetUserList", param, userToken, true, respData => {
          callSuccess(respData);
        }, callFail);
      },
  };

  export default SensorRequestMeeting;

