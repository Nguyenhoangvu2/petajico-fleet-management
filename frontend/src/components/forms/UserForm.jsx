import { useState } from 'react';
import { User, Mail, Phone, Lock, Shield, UserCircle } from 'lucide-react';

const emptyForm = { 
  username: '', 
  password: '', 
  full_name: '', 
  email: '', 
  phone: '', 
  address: '',
  role: 'user' 
};

export default function UserForm({ 
  value = emptyForm, 
  onChange, 
  onSubmit, 
  submitText = 'Lưu', 
  loading = false, 
  isEdit = false 
}) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field, e) => {
    const val = e.target.value;
    
    // Clear error when field changes
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
    
    onChange(field, val);
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const validate = () => {
    const newErrors = {};
    
    if (!value.username?.trim()) {
      newErrors.username = 'Vui lòng nhập tên đăng nhập';
    } else if (value.username.length < 3) {
      newErrors.username = 'Tên đăng nhập phải có ít nhất 3 ký tự';
    }
    
    if (!isEdit && !value.password) {
      newErrors.password = 'Vui lòng nhập mật khẩu';
    } else if (value.password && value.password.length < 6) {
      newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
    }
    
    if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
      newErrors.email = 'Email không hợp lệ';
    }
    
    if (value.phone && !/^[0-9]{10,11}$/.test(value.phone)) {
      newErrors.phone = 'Số điện thoại không hợp lệ (10-11 số)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(e);
    }
  };

  const showError = (field) => touched[field] && errors[field];

  const roleOptions = [
    { value: 'admin', label: 'Quản trị viên', description: 'Toàn quyền truy cập hệ thống' },
    { value: 'user', label: 'Người dùng', description: 'Xem, sửa, xóa dữ liệu được phân công' },
  ];

  return (
    <form onSubmit={handleSubmit}>
      <div className="row g-3">
        {/* Username */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Tên đăng nhập <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <UserCircle size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className={`form-control ${showError('username') ? 'is-invalid' : ''}`}
              value={value.username || ''}
              onChange={(e) => handleChange('username', e)}
              onBlur={() => handleBlur('username')}
              placeholder="VD: nguyenvana"
              required
              disabled={isEdit}
            />
          </div>
          {isEdit && (
            <div className="form-text text-muted">Không thể thay đổi tên đăng nhập</div>
          )}
          {showError('username') && <div className="invalid-feedback">{errors.username}</div>}
        </div>

        {/* Full Name */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Họ và tên</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <User size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className="form-control"
              value={value.full_name || ''}
              onChange={(e) => handleChange('full_name', e)}
              placeholder="VD: Nguyễn Văn A"
            />
          </div>
        </div>

        {/* Email */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Email</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Mail size={16} className="text-secondary" />
            </span>
            <input
              type="email"
              className={`form-control ${showError('email') ? 'is-invalid' : ''}`}
              value={value.email || ''}
              onChange={(e) => handleChange('email', e)}
              onBlur={() => handleBlur('email')}
              placeholder="example@email.com"
            />
          </div>
          {showError('email') && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        {/* Phone */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Số điện thoại</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Phone size={16} className="text-secondary" />
            </span>
            <input
              type="tel"
              className={`form-control ${showError('phone') ? 'is-invalid' : ''}`}
              value={value.phone || ''}
              onChange={(e) => handleChange('phone', e)}
              onBlur={() => handleBlur('phone')}
              placeholder="0901234567"
            />
          </div>
          {showError('phone') && <div className="invalid-feedback">{errors.phone}</div>}
        </div>

        {/* Password */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            {isEdit ? 'Mật khẩu mới' : 'Mật khẩu'}
            {!isEdit && <span className="text-danger">*</span>}
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Lock size={16} className="text-secondary" />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              className={`form-control ${showError('password') ? 'is-invalid' : ''}`}
              value={value.password || ''}
              onChange={(e) => handleChange('password', e)}
              onBlur={() => handleBlur('password')}
              placeholder={isEdit ? 'Để trống nếu không đổi' : 'Nhập mật khẩu'}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>
          {showError('password') && <div className="invalid-feedback">{errors.password}</div>}
          {isEdit && (
            <div className="form-text text-muted">Để trống nếu không muốn đổi mật khẩu</div>
          )}
        </div>

        {/* Role */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Vai trò</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Shield size={16} className="text-secondary" />
            </span>
            <select
              className="form-select"
              value={value.role || 'user'}
              onChange={(e) => handleChange('role', e)}
            >
              {roleOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} - {opt.description}
                </option>
              ))}
            </select>
          </div>
          <div className="form-text text-muted">
            {value.role === 'admin' 
              ? 'Quản trị viên có toàn quyền truy cập hệ thống' 
              : 'Người dùng chỉ thấy dữ liệu được phân công'}
          </div>
        </div>

        {/* Address */}
        <div className="col-12">
          <label className="form-label fw-semibold">Địa chỉ</label>
          <div className="input-group">
            <span className="input-group-text bg-light align-items-start pt-2">
              <User size={16} className="text-secondary" />
            </span>
            <textarea
              className="form-control"
              value={value.address || ''}
              onChange={(e) => handleChange('address', e)}
              rows="2"
              placeholder="Nhập địa chỉ liên hệ"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="col-12">
          <hr className="my-2" />
          <div className="d-flex justify-content-end gap-2">
            <button type="submit" className="btn btn-primary px-4" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" />
                  Đang xử lý...
                </>
              ) : (
                <>
                  <User size={16} className="me-2" />
                  {submitText}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}