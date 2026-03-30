import { useState, useEffect } from 'react';
import { vehicleApi } from '../../api/vehicleApi';
import { Calendar, DollarSign, Tag, FileText, AlertCircle, Wrench } from 'lucide-react';

const emptyForm = { 
  vehicle_id: '', 
  title: '', 
  description: '', 
  cost: '', 
  maintenance_date: '', 
  status: 'pending',
  type: 'regular'
};

export default function MaintenanceForm({ value = emptyForm, onChange, onSubmit, submitText = 'Lưu', loading = false }) {
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadVehicles = async () => {
      setLoadingVehicles(true);
      try {
        const response = await vehicleApi.getList({ limit: 100 });
        const vehicleData = response?.data || response;
        setVehicles(Array.isArray(vehicleData) ? vehicleData : (vehicleData?.items || []));
      } catch (err) {
        console.error('Failed to load vehicles:', err);
        setVehicles([]);
      } finally {
        setLoadingVehicles(false);
      }
    };
    loadVehicles();
  }, []);

  const handleChange = (field, e) => {
    let val = e.target.value;
    if (field === 'cost') {
      val = val === '' ? '' : Number(val);
    }
    // Clear error when field changes
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
    onChange(field, val);
  };

  const validate = () => {
    const newErrors = {};
    if (!value.vehicle_id) newErrors.vehicle_id = 'Vui lòng chọn phương tiện';
    if (!value.title?.trim()) newErrors.title = 'Vui lòng nhập tiêu đề';
    if (!value.maintenance_date) newErrors.maintenance_date = 'Vui lòng chọn ngày bảo trì';
    if (value.cost && value.cost < 0) newErrors.cost = 'Chi phí không thể âm';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(e);
    }
  };

  const statusOptions = [
    { value: 'pending', label: 'Chờ thực hiện', color: 'warning', icon: '⏳' },
    { value: 'in_progress', label: 'Đang thực hiện', color: 'info', icon: '🔄' },
    { value: 'completed', label: 'Hoàn thành', color: 'success', icon: '✅' },
    { value: 'cancelled', label: 'Đã hủy', color: 'danger', icon: '❌' },
  ];

  const typeOptions = [
    { value: 'regular', label: 'Bảo trì định kỳ', color: 'info', icon: '🔄' },
    { value: 'emergency', label: 'Bảo trì khẩn cấp', color: 'danger', icon: '⚠️' },
    { value: 'repair', label: 'Sửa chữa', color: 'warning', icon: '🔧' },
  ];

  const formatCurrency = (val) => {
    if (!val) return '';
    return new Intl.NumberFormat('vi-VN').format(val);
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
              <Tag size={16} className="text-secondary" />
            </span>
            <select
              className={`form-select ${errors.vehicle_id ? 'is-invalid' : ''}`}
              value={value.vehicle_id || ''}
              onChange={(e) => handleChange('vehicle_id', e)}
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
          {errors.vehicle_id && <div className="invalid-feedback">{errors.vehicle_id}</div>}
        </div>

        {/* Title */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Tiêu đề <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Wrench size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              value={value.title || ''}
              onChange={(e) => handleChange('title', e)}
              placeholder="VD: Thay dầu động cơ, Kiểm tra phanh..."
              required
            />
          </div>
          {errors.title && <div className="invalid-feedback">{errors.title}</div>}
        </div>

        {/* Type */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Loại bảo trì</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <AlertCircle size={16} className="text-secondary" />
            </span>
            <select
              className="form-select"
              value={value.type || 'regular'}
              onChange={(e) => handleChange('type', e)}
            >
              {typeOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Cost */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Chi phí (VNĐ)</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <DollarSign size={16} className="text-secondary" />
            </span>
            <input
              type="number"
              className={`form-control ${errors.cost ? 'is-invalid' : ''}`}
              value={value.cost || ''}
              onChange={(e) => handleChange('cost', e)}
              step="1000"
              placeholder="0"
            />
          </div>
          {errors.cost && <div className="invalid-feedback">{errors.cost}</div>}
          {value.cost > 0 && (
            <div className="form-text text-success">
              ~ {formatCurrency(value.cost)} VNĐ
            </div>
          )}
        </div>

        {/* Maintenance Date */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Ngày bảo trì <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Calendar size={16} className="text-secondary" />
            </span>
            <input
              type="date"
              className={`form-control ${errors.maintenance_date ? 'is-invalid' : ''}`}
              value={value.maintenance_date || ''}
              onChange={(e) => handleChange('maintenance_date', e)}
              required
            />
          </div>
          {errors.maintenance_date && <div className="invalid-feedback">{errors.maintenance_date}</div>}
        </div>

        {/* Status */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Trạng thái</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              {statusOptions.find(opt => opt.value === value.status)?.icon || '📋'}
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

        {/* Description */}
        <div className="col-12">
          <label className="form-label fw-semibold">Mô tả</label>
          <div className="input-group">
            <span className="input-group-text bg-light align-items-start pt-2">
              <FileText size={16} className="text-secondary" />
            </span>
            <textarea
              className="form-control"
              value={value.description || ''}
              onChange={(e) => handleChange('description', e)}
              rows="4"
              placeholder="Nhập mô tả chi tiết về công việc bảo trì..."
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
                  <Wrench size={16} className="me-2" />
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