import axiosClient from './axiosClient';

export const vehicleApi = {
  // ==================== USER & ADMIN ====================
  
  // Lấy danh sách phương tiện
  getList(params) { 
    return axiosClient.get('/vehicles', { params }); 
  },
  
  // Lấy chi tiết phương tiện
  getDetail(id) { 
    return axiosClient.get(`/vehicles/${id}`); 
  },
  
  // Tạo phương tiện mới
  create(payload) { 
    return axiosClient.post('/vehicles', payload); 
  },
  
  // Cập nhật phương tiện
  update(id, payload) { 
    return axiosClient.put(`/vehicles/${id}`, payload); 
  },
  
  // Xóa phương tiện
  remove(id) { 
    return axiosClient.delete(`/vehicles/${id}`); 
  },
  
  // Cập nhật trạng thái
  updateStatus(id, payload) { 
    return axiosClient.patch(`/vehicles/${id}/status`, payload); 
  },
  
  // Lấy phương tiện theo trạng thái
  getByStatus(status, params) { 
    return axiosClient.get(`/vehicles/status/${status}`, { params }); 
  },
  
  // Lấy phương tiện đang sử dụng
  getActive(params) { 
    return axiosClient.get('/vehicles/active', { params }); 
  },
  
  // Lấy phương tiện có thể phân công
  getAvailable(params) { 
    return axiosClient.get('/vehicles/available', { params }); 
  },
  
  // Lấy lịch sử phân công của xe
  getAssignmentHistory(id, params) { 
    return axiosClient.get(`/vehicles/${id}/assignments`, { params }); 
  },
  
  // Lấy lịch sử bảo trì của xe
  getMaintenanceHistory(id, params) { 
    return axiosClient.get(`/vehicles/${id}/maintenance`, { params }); 
  },
  
  // Lấy phụ tùng của xe
  getParts(id, params) { 
    return axiosClient.get(`/vehicles/${id}/parts`, { params }); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Phân công phương tiện
  assign(id, payload) { 
    return axiosClient.post(`/vehicles/${id}/assign`, payload); 
  },
  
  // Thu hồi phương tiện
  unassign(id, payload) { 
    return axiosClient.post(`/vehicles/${id}/unassign`, payload); 
  },
  
  // Thống kê phương tiện
  getStats(params) { 
    return axiosClient.get('/vehicles/stats', { params }); 
  },
};