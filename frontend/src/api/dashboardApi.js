import axiosClient from './axiosClient';

export const dashboardApi = {
  // ==================== USER & ADMIN ====================
  
  // Dashboard tổng quan
  getOverview(params) { 
    return axiosClient.get('/dashboard/overview', { params }); 
  },
  
  // Dashboard riêng cho user
  getUserDashboard() { 
    return axiosClient.get('/dashboard/my-dashboard'); 
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Thống kê hoạt động của user
  getUserActivityStats(params) { 
    return axiosClient.get('/dashboard/user-activity', { params }); 
  },
  
  // Thống kê phương tiện
  getVehicleStats(params) { 
    return axiosClient.get('/dashboard/vehicle-stats', { params }); 
  },
  
  // Thống kê bảo trì
  getMaintenanceStats(params) { 
    return axiosClient.get('/dashboard/maintenance-stats', { params }); 
  },
  
  // Xuất báo cáo
  exportReport(params) { 
    return axiosClient.download('/dashboard/export', params, `report_${Date.now()}.csv`); 
  },
  
  // Thống kê nhanh
  getQuickStats() { 
    return axiosClient.get('/dashboard/quick-stats'); 
  },
};