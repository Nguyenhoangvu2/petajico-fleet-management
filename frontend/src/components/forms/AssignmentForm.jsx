import { useState, useEffect } from 'react';
import { vehicleApi } from '../../api/vehicleApi';
import { userApi } from '../../api/userApi';
import { Car, User, Calendar, FileText, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';

const emptyForm = { 
  vehicle_id: '', 
  user_id: '', 
  assigned_date: '', 
  note: '', 
  status: 'pending' 
};

export default function AssignmentForm({ value = emptyForm, onChange, onSubmit, submitText = 'Lưu', loading = false }) {
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Load vehicles for dropdown
  useEffect(() => {
    const loadVehicles = async () => {
      setLoadingVehicles(true);
      try {
        const response = await vehicleApi.getList({ limit: 100 });
        const vehicleData = response?.data || response;
        const vehicleList = Array.isArray(vehicleData) ? vehicleData : (vehicleData?.items || []);
        setVehicles(vehicleList);
      } catch (err) {
        console.error('Failed to load vehicles:', err);
        setVehicles([]);
      } finally {
        setLoadingVehicles(false);
      }
    };
    loadVehicles();
  }, []);

  // Load users for dropdown
  useEffect(() => {
    const loadUsers = async () => {
      setLoadingUsers(true);
      try {
        const response = await userApi.getList({ limit: 100 });
        const userData = response?.data || response;
        const userList = Array.isArray(userData) ? userData : (userData?.items || []);
        setUsers(userList);
      } catch (err) {
        console.error('Failed to load users:', err);
        setUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    };
    loadUsers();
  }, []);

  const handleChange = (field, e) => {
    let val = e.target.value;
    
    // Xử lý số
    if (field === 'vehicle_id' || field === 'user_id') {
      val = val === '' ? '' : Number(val);
    }
    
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
    if (!value.vehicle_id) newErrors.vehicle_id = 'Vui lòng chọn phương tiện';
    if (!value.user_id) newErrors.user_id = 'Vui lòng chọn người dùng';
    if (!value.assigned_date) newErrors.assigned_date = 'Vui lòng chọn ngày phân công';
    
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

  const statusOptions = [
    { value: 'pending', label: 'Chờ duyệt', icon: Clock, color: 'warning' },
    { value: 'approved', label: 'Đã duyệt', icon: CheckCircle, color: 'success' },
    { value: 'active', label: 'Đang hoạt động', icon: Car, color: 'info' },
    { value: 'inactive', label: 'Kết thúc', icon: XCircle, color: 'secondary' },
    { value: 'rejected', label: 'Từ chối', icon: AlertCircle, color: 'danger' },
  ];

  const getStatusIcon = (status) => {
    const option = statusOptions.find(opt => opt.value === status);
    const Icon = option?.icon || AlertCircle;
    return <Icon size={16} className={`text-${option?.color}`} />;
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="row g-3">
        {/* Vehicle - Dropdown */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Phương tiện <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Car size={16} className="text-secondary" />
            </span>
            <select
              className={`form-select ${showError('vehicle_id') ? 'is-invalid' : ''}`}
              value={value.vehicle_id || ''}
              onChange={(e) => handleChange('vehicle_id', e)}
              onBlur={() => handleBlur('vehicle_id')}
              required
              disabled={loading || loadingVehicles}
            >
              <option value="">-- Chọn phương tiện --</option>
              {vehicles.map(vehicle => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name} - {vehicle.plate}
                </option>
              ))}
            </select>
          </div>
          {loadingVehicles && (
            <div className="form-text text-muted">
              <div className="spinner-border spinner-border-sm me-1" role="status" />
              Đang tải danh sách...
            </div>
          )}
          {showError('vehicle_id') && <div className="invalid-feedback">{errors.vehicle_id}</div>}
        </div>

        {/* User - Dropdown */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Người dùng <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <User size={16} className="text-secondary" />
            </span>
            <select
              className={`form-select ${showError('user_id') ? 'is-invalid' : ''}`}
              value={value.user_id || ''}
              onChange={(e) => handleChange('user_id', e)}
              onBlur={() => handleBlur('user_id')}
              required
              disabled={loading || loadingUsers}
            >
              <option value="">-- Chọn người dùng --</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.full_name || user.username} ({user.role === 'admin' ? 'Quản trị viên' : 'Người dùng'})
                </option>
              ))}
            </select>
          </div>
          {loadingUsers && (
            <div className="form-text text-muted">
              <div className="spinner-border spinner-border-sm me-1" role="status" />
              Đang tải danh sách...
            </div>
          )}
          {showError('user_id') && <div className="invalid-feedback">{errors.user_id}</div>}
        </div>

        {/* Assigned Date */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Ngày phân công <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Calendar size={16} className="text-secondary" />
            </span>
            <input
              type="date"
              className={`form-control ${showError('assigned_date') ? 'is-invalid' : ''}`}
              value={value.assigned_date || ''}
              onChange={(e) => handleChange('assigned_date', e)}
              onBlur={() => handleBlur('assigned_date')}
              required
            />
          </div>
          {showError('assigned_date') && <div className="invalid-feedback">{errors.assigned_date}</div>}
        </div>

        {/* Status */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Trạng thái</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              {getStatusIcon(value.status)}
            </span>
            <select
              className="form-select"
              value={value.status || 'pending'}
              onChange={(e) => handleChange('status', e)}
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Note */}
        <div className="col-12">
          <label className="form-label fw-semibold">Ghi chú</label>
          <div className="input-group">
            <span className="input-group-text bg-light align-items-start pt-2">
              <FileText size={16} className="text-secondary" />
            </span>
            <textarea
              className="form-control"
              value={value.note || ''}
              onChange={(e) => handleChange('note', e)}
              rows="3"
              placeholder="Nhập ghi chú (không bắt buộc)..."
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
                  <Car size={16} className="me-2" />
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