import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPath";

export const requestsApi = {
  getInbox: async () => {
    const response = await axiosInstance.get(API_PATHS.REQUESTS.GET_INBOX);
    return response.data;
  },
  getMyRequests: async () => {
    const response = await axiosInstance.get(API_PATHS.REQUESTS.GET_MY_REQUESTS);
    return response.data;
  },
  submitRequest: async (requestData) => {
    const response = await axiosInstance.post(API_PATHS.REQUESTS.SUBMIT, requestData);
    return response.data;
  },
  processApproval: async (requestId, approvalData) => {
    const response = await axiosInstance.patch(
      API_PATHS.REQUESTS.UPDATE_STATUS(requestId), 
      approvalData
    );
    return response.data;
  }
};