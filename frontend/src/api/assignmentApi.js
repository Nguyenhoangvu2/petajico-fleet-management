import axiosClient from './axiosClient';

export const assignmentApi = {
  // ==================== USER & ADMIN ====================
  
  // Lấy danh sách phân công
  getList(params) { 
    return axiosClient.get('/assignments', { params }); 
  },
  
  // Lấy chi tiết phân công
  getDetail(id) { 
    return axiosClient.get(`/assignments/${id}`); 
  },
  
  // Tạo phân công mới (chỉ admin)
  create(payload) { 
    return axiosClient.post('/assignments', payload); 
  },
  
  // Cập nhật phân công (chỉ admin)
  update(id, payload) { 
    return axiosClient.put(`/assignments/${id}`, payload); 
  },
  
  // Xóa phân công (chỉ admin)
  remove(id) { 
    return axiosClient.delete(`/assignments/${id}`); 
  },
  
  // Lấy phân công của user hiện tại
  getMyAssignments(params) { 
    return axiosClient.get('/assignments/my/assignments', { params }); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Phê duyệt phân công
  approve(id, payload = {}) { 
    return axiosClient.patch(`/assignments/${id}/approve`, payload); 
  },
  
  // Từ chối phân công
  reject(id, payload = {}) { 
    return axiosClient.patch(`/assignments/${id}/reject`, payload); 
  },
  
  // Lấy phân công theo phương tiện
  getByVehicle(vehicleId, params) { 
    return axiosClient.get(`/assignments/vehicle/${vehicleId}`, { params }); 
  },
  
  // Lấy phân công theo user
  getByUser(userId, params) { 
    return axiosClient.get(`/assignments/user/${userId}`, { params }); 
  },
  
  // Thống kê phân công
  getStats(params) { 
    return axiosClient.get('/assignments/stats', { params }); 
  },
};