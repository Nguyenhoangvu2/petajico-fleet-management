import { useState } from 'react';
import PropTypes from 'prop-types';
import { Car, Calendar, Users, Palette, Hash, Tag, FileText } from 'lucide-react';

const defaultValue = { 
  name: '', 
  plate: '', 
  type: '', 
  model: '', 
  brand: '', 
  year: '', 
  color: '',
  capacity: '', 
  status: 'available', 
  note: '' 
};

export default function VehicleForm({ 
  value = defaultValue, 
  onChange, 
  onSubmit, 
  submitText = 'Lưu',
  loading = false,
  readOnly = false,
  showStatus = true,
}) {
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (field, val) => {
    // Clear error for this field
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
    
    // Name validation
    if (!value.name?.trim()) {
      newErrors.name = 'Vui lòng nhập tên phương tiện';
    } else if (value.name.length < 2) {
      newErrors.name = 'Tên phương tiện phải có ít nhất 2 ký tự';
    } else if (value.name.length > 255) {
      newErrors.name = 'Tên phương tiện không được vượt quá 255 ký tự';
    }
    
    // Plate validation
    if (!value.plate?.trim()) {
      newErrors.plate = 'Vui lòng nhập biển số xe';
    } else if (value.plate.length < 3) {
      newErrors.plate = 'Biển số xe phải có ít nhất 3 ký tự';
    } else if (value.plate.length > 20) {
      newErrors.plate = 'Biển số xe không được vượt quá 20 ký tự';
    }
    
    // Year validation
    if (value.year) {
      const yearNum = Number(value.year);
      const currentYear = new Date().getFullYear();
      if (isNaN(yearNum)) {
        newErrors.year = 'Năm sản xuất không hợp lệ';
      } else if (yearNum < 1900) {
        newErrors.year = 'Năm sản xuất phải từ 1900 trở lên';
      } else if (yearNum > currentYear + 1) {
        newErrors.year = `Năm sản xuất không được vượt quá ${currentYear + 1}`;
      }
    }
    
    // Capacity validation
    if (value.capacity) {
      const capacityNum = Number(value.capacity);
      if (isNaN(capacityNum)) {
        newErrors.capacity = 'Sức chứa không hợp lệ';
      } else if (capacityNum < 0) {
        newErrors.capacity = 'Sức chứa không thể âm';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate() && onSubmit) {
      onSubmit(e);
    }
  };

  const statusOptions = [
    { value: 'available', label: 'Có sẵn', color: 'success' },
    { value: 'active', label: 'Đang hoạt động', color: 'info' },
    { value: 'assigned', label: 'Đã phân công', color: 'warning' },
    { value: 'maintenance', label: 'Đang bảo trì', color: 'warning' },
    { value: 'repairing', label: 'Đang sửa chữa', color: 'danger' },
    { value: 'inactive', label: 'Ngừng hoạt động', color: 'danger' },
  ];

  const vehicleTypes = [
    { value: '', label: '-- Chọn loại xe --' },
    { value: 'Sedan', label: 'Sedan' },
    { value: 'SUV', label: 'SUV' },
    { value: 'Hatchback', label: 'Hatchback' },
    { value: 'Pickup', label: 'Pickup' },
    { value: 'Van', label: 'Van' },
    { value: 'Truck', label: 'Truck' },
    { value: 'Bus', label: 'Bus' },
    { value: 'Motorcycle', label: 'Xe máy' },
    { value: 'Other', label: 'Khác' },
  ];

  const brands = [
    { value: '', label: '-- Chọn hãng xe --' },
    { value: 'Toyota', label: 'Toyota' },
    { value: 'Honda', label: 'Honda' },
    { value: 'Hyundai', label: 'Hyundai' },
    { value: 'Kia', label: 'Kia' },
    { value: 'Ford', label: 'Ford' },
    { value: 'Mazda', label: 'Mazda' },
    { value: 'Mitsubishi', label: 'Mitsubishi' },
    { value: 'Nissan', label: 'Nissan' },
    { value: 'VinFast', label: 'VinFast' },
    { value: 'BMW', label: 'BMW' },
    { value: 'Mercedes', label: 'Mercedes' },
    { value: 'Other', label: 'Khác' },
  ];

  const colors = [
    { value: '', label: '-- Chọn màu --' },
    { value: 'Đen', label: 'Đen' },
    { value: 'Trắng', label: 'Trắng' },
    { value: 'Xám', label: 'Xám' },
    { value: 'Đỏ', label: 'Đỏ' },
    { value: 'Xanh', label: 'Xanh' },
    { value: 'Vàng', label: 'Vàng' },
    { value: 'Cam', label: 'Cam' },
    { value: 'Nâu', label: 'Nâu' },
    { value: 'Bạc', label: 'Bạc' },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  // Helper để kiểm tra lỗi hiển thị
  const showError = (field) => touched[field] && errors[field];

  return (
    <form className="vehicle-form" onSubmit={handleSubmit}>
      <div className="row g-3">
        {/* Name */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Tên phương tiện <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Car size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className={`form-control ${showError('name') ? 'is-invalid' : ''}`}
              value={value.name || ''}
              onChange={(e) => handleChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder="VD: Toyota Camry"
              required
              disabled={loading || readOnly}
            />
          </div>
          {showError('name') && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        {/* Plate */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Biển số xe <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Hash size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className={`form-control ${showError('plate') ? 'is-invalid' : ''}`}
              value={value.plate || ''}
              onChange={(e) => handleChange('plate', e.target.value)}
              onBlur={() => handleBlur('plate')}
              placeholder="VD: 30A-12345"
              required
              disabled={loading || readOnly}
            />
          </div>
          {showError('plate') && <div className="invalid-feedback">{errors.plate}</div>}
        </div>

        {/* Type */}
        <div className="col-md-4">
          <label className="form-label fw-semibold">Loại xe</label>
          <select
            className="form-select"
            value={value.type || ''}
            onChange={(e) => handleChange('type', e.target.value)}
            disabled={loading || readOnly}
          >
            {vehicleTypes.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Brand */}
        <div className="col-md-4">
          <label className="form-label fw-semibold">Hãng xe</label>
          <select
            className="form-select"
            value={value.brand || ''}
            onChange={(e) => handleChange('brand', e.target.value)}
            disabled={loading || readOnly}
          >
            {brands.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div className="col-md-4">
          <label className="form-label fw-semibold">Model</label>
          <input
            type="text"
            className="form-control"
            value={value.model || ''}
            onChange={(e) => handleChange('model', e.target.value)}
            placeholder="VD: Camry 2.5Q"
            disabled={loading || readOnly}
          />
        </div>

        {/* Year */}
        <div className="col-md-4">
          <label className="form-label fw-semibold">Năm sản xuất</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Calendar size={16} className="text-secondary" />
            </span>
            <select
              className={`form-select ${showError('year') ? 'is-invalid' : ''}`}
              value={value.year || ''}
              onChange={(e) => handleChange('year', e.target.value)}
              disabled={loading || readOnly}
            >
              <option value="">-- Chọn năm --</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          {showError('year') && <div className="invalid-feedback">{errors.year}</div>}
        </div>

        {/* Color */}
        <div className="col-md-4">
          <label className="form-label fw-semibold">Màu sắc</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Palette size={16} className="text-secondary" />
            </span>
            <select
              className="form-select"
              value={value.color || ''}
              onChange={(e) => handleChange('color', e.target.value)}
              disabled={loading || readOnly}
            >
              {colors.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Capacity */}
        <div className="col-md-4">
          <label className="form-label fw-semibold">Sức chứa (người)</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Users size={16} className="text-secondary" />
            </span>
            <input
              type="number"
              min="0"
              step="1"
              className={`form-control ${showError('capacity') ? 'is-invalid' : ''}`}
              value={value.capacity || ''}
              onChange={(e) => handleChange('capacity', e.target.value)}
              placeholder="VD: 5"
              disabled={loading || readOnly}
            />
          </div>
          {showError('capacity') && <div className="invalid-feedback">{errors.capacity}</div>}
        </div>

        {/* Status */}
        {showStatus && (
          <div className="col-md-6">
            <label className="form-label fw-semibold">Trạng thái</label>
            <select
              className="form-select"
              value={value.status || 'available'}
              onChange={(e) => handleChange('status', e.target.value)}
              disabled={loading || readOnly}
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        )}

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
              onChange={(e) => handleChange('note', e.target.value)}
              rows="3"
              placeholder="Nhập ghi chú về phương tiện (không bắt buộc)..."
              disabled={loading || readOnly}
            />
          </div>
        </div>

        {/* Actions */}
        {!readOnly && (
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
        )}
      </div>
    </form>
  );
}

VehicleForm.propTypes = {
  value: PropTypes.shape({
    name: PropTypes.string,
    plate: PropTypes.string,
    type: PropTypes.string,
    model: PropTypes.string,
    brand: PropTypes.string,
    year: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    color: PropTypes.string,
    capacity: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    status: PropTypes.string,
    note: PropTypes.string,
  }),
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func,
  submitText: PropTypes.string,
  loading: PropTypes.bool,
  readOnly: PropTypes.bool,
  showStatus: PropTypes.bool,
};

VehicleForm.defaultProps = {
  submitText: 'Lưu',
  loading: false,
  readOnly: false,
  showStatus: true,
};