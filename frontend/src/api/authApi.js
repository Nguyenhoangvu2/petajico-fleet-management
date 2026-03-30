import axiosClient from './axiosClient';

export const authApi = {
  // ==================== PUBLIC ====================
  
  // Đăng nhập
  login(payload) { 
    return axiosClient.post('/auth/login', payload); 
  },
  
  // ==================== CẦN XÁC THỰC ====================
  
  // Lấy thông tin cá nhân
  getProfile() { 
    return axiosClient.get('/auth/profile'); 
  },
  
  // Cập nhật thông tin cá nhân
  updateProfile(payload) { 
    return axiosClient.put('/auth/profile', payload); 
  },
  
  // Đổi mật khẩu
  changePassword(payload) { 
    return axiosClient.post('/auth/change-password', payload); 
  },
  
  // Đăng xuất
  logout() { 
    return axiosClient.post('/auth/logout'); 
  },
  
  // Refresh token
  refreshToken(payload) {
    return axiosClient.post('/auth/refresh-token', payload);
  },
  
  // ==================== CHỈ ADMIN ====================
  
  // Đăng ký tài khoản mới (chỉ admin)
  register(payload) { 
    return axiosClient.post('/auth/register', payload); 
  },
};