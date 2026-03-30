import axiosClient from './axiosClient';

export const userApi = {
  // ==================== USER & ADMIN ====================
  
  // Lấy danh sách user (admin thấy tất cả, user thấy mình)
  getList(params) { 
    return axiosClient.get('/users', { params }); 
  },
  
  // Lấy chi tiết user
  getDetail(id) { 
    return axiosClient.get(`/users/${id}`); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Tạo user mới
  create(payload) { 
    return axiosClient.post('/users', payload); 
  },
  
  // Cập nhật user
  update(id, payload) { 
    return axiosClient.put(`/users/${id}`, payload); 
  },
  
  // Xóa user
  remove(id) { 
    return axiosClient.delete(`/users/${id}`); 
  },
  
  // Cập nhật vai trò
  updateRole(id, payload) { 
    return axiosClient.patch(`/users/${id}/role`, payload); 
  },
  
  // Khóa/Mở khóa tài khoản
  toggleStatus(id, payload) { 
    return axiosClient.patch(`/users/${id}/status`, payload); 
  },
  
  // Đặt lại mật khẩu
  resetPassword(id, payload) { 
    return axiosClient.post(`/users/${id}/reset-password`, payload); 
  },
  
  // Lấy hoạt động của user
  getActivities(id, params) { 
    return axiosClient.get(`/users/${id}/activities`, { params }); 
  },
  
  // Lấy phương tiện user đang dùng
  getVehicles(id, params) { 
    return axiosClient.get(`/users/${id}/vehicles`, { params }); 
  },
  
  // Thống kê user
  getStats(params) { 
    return axiosClient.get('/users/stats', { params }); 
  },
};