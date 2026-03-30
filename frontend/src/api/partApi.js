import axiosClient from './axiosClient';

export const partApi = {
  // ==================== USER & ADMIN ====================
  
  // Lấy danh sách phụ tùng
  getList(params) { 
    return axiosClient.get('/parts', { params }); 
  },
  
  // Lấy chi tiết phụ tùng
  getDetail(id) { 
    return axiosClient.get(`/parts/${id}`); 
  },
  
  // Tạo phụ tùng mới
  create(payload) { 
    return axiosClient.post('/parts', payload); 
  },
  
  // Cập nhật phụ tùng
  update(id, payload) { 
    return axiosClient.put(`/parts/${id}`, payload); 
  },
  
  // Xóa phụ tùng
  remove(id) { 
    return axiosClient.delete(`/parts/${id}`); 
  },
  
  // Cập nhật tồn kho
  updateStock(id, payload) { 
    return axiosClient.patch(`/parts/${id}/stock`, payload); 
  },
  
  // Nhập kho
  importStock(id, payload) { 
    return axiosClient.post(`/parts/${id}/import`, payload); 
  },
  
  // Xuất kho
  exportStock(id, payload) { 
    return axiosClient.post(`/parts/${id}/export`, payload); 
  },
  
  // Lấy phụ tùng sắp hết hàng
  getLowStock(params) { 
    return axiosClient.get('/parts/low-stock', { params }); 
  },
  
  // Lấy phụ tùng theo danh mục
  getByCategory(category, params) { 
    return axiosClient.get(`/parts/category/${category}`, { params }); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Thống kê phụ tùng
  getStats(params) { 
    return axiosClient.get('/parts/stats', { params }); 
  },
};