import axiosClient from './axiosClient';

export const logApi = {
  // ==================== USER & ADMIN ====================
  
  // Lấy danh sách log
  getList(params) { 
    return axiosClient.get('/logs', { params }); 
  },
  
  // Lấy chi tiết log
  getDetail(id) { 
    return axiosClient.get(`/logs/${id}`); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Lấy log theo user
  getByUser(userId, params) { 
    return axiosClient.get(`/logs/user/${userId}`, { params }); 
  },
  
  // Lấy log theo action
  getByAction(action, params) { 
    return axiosClient.get(`/logs/action/${action}`, { params }); 
  },
  
  // Thống kê log
  getStatistics(params) { 
    return axiosClient.get('/logs/statistics', { params }); 
  },
  
  // Xuất log
  exportLogs(params) { 
    return axiosClient.download('/logs/export', params, `logs_${Date.now()}.csv`); 
  },
  
  // Xóa log cũ
  clearOldLogs(payload) { 
    return axiosClient.delete('/logs/clear', { data: payload }); 
  },
};