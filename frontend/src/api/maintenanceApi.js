import axiosClient from './axiosClient';

export const maintenanceApi = {
  // ==================== USER & ADMIN ====================
  
  // Lấy danh sách bảo trì
  getList(params) { 
    return axiosClient.get('/maintenance', { params }); 
  },
  
  // Lấy chi tiết bảo trì
  getDetail(id) { 
    return axiosClient.get(`/maintenance/${id}`); 
  },
  
  // Tạo bảo trì mới
  create(payload) { 
    return axiosClient.post('/maintenance', payload); 
  },
  
  // Cập nhật bảo trì
  update(id, payload) { 
    return axiosClient.put(`/maintenance/${id}`, payload); 
  },
  
  // Xóa bảo trì
  remove(id) { 
    return axiosClient.delete(`/maintenance/${id}`); 
  },
  
  // Hoàn thành bảo trì
  complete(id, payload) { 
    return axiosClient.patch(`/maintenance/${id}/complete`, payload); 
  },
  
  // Lấy bảo trì theo phương tiện
  getByVehicle(vehicleId, params) { 
    return axiosClient.get(`/maintenance/vehicle/${vehicleId}`, { params }); 
  },
  
  // Lấy bảo trì sắp tới
  getUpcoming(params) { 
    return axiosClient.get('/maintenance/upcoming', { params }); 
  },
  
  // Lấy bảo trì quá hạn
  getOverdue(params) { 
    return axiosClient.get('/maintenance/overdue', { params }); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Thống kê bảo trì
  getStats(params) { 
    return axiosClient.get('/maintenance/stats', { params }); 
  },
};