import { useState, useEffect } from 'react';
import { vehicleApi } from '../../api/vehicleApi';
import { Package, Tag, DollarSign, Truck, Calendar, FileText, AlertCircle, Hash, Box } from 'lucide-react';

const emptyForm = { 
  vehicle_id: '', 
  maintenance_id: '', 
  name: '', 
  part_number: '', 
  category: '',
  quantity: 1, 
  unit_price: '', 
  supplier: '', 
  installed_date: '', 
  note: '', 
  status: 'available',
  min_quantity: 0
};

export default function PartForm({ value = emptyForm, onChange, onSubmit, submitText = 'Lưu', loading = false }) {
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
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

  const handleChange = (field, e) => {
    let val = e.target.value;
    
    // Xử lý số
    if (field === 'quantity' || field === 'unit_price' || field === 'min_quantity') {
      val = val === '' ? 0 : Number(val);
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
    if (!value.name?.trim()) newErrors.name = 'Vui lòng nhập tên phụ tùng';
    if (value.quantity && value.quantity < 0) newErrors.quantity = 'Số lượng không thể âm';
    if (value.unit_price && value.unit_price < 0) newErrors.unit_price = 'Đơn giá không thể âm';
    if (value.min_quantity && value.min_quantity < 0) newErrors.min_quantity = 'Số lượng tối thiểu không thể âm';
    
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
    { value: 'available', label: 'Còn hàng', color: 'success' },
    { value: 'installed', label: 'Đã lắp đặt', color: 'info' },
    { value: 'damaged', label: 'Hư hỏng', color: 'danger' },
    { value: 'replaced', label: 'Đã thay thế', color: 'warning' },
    { value: 'out_of_stock', label: 'Hết hàng', color: 'danger' },
  ];

  const categoryOptions = [
    { value: '', label: '-- Chọn danh mục --' },
    { value: 'engine', label: 'Động cơ' },
    { value: 'brake', label: 'Phanh' },
    { value: 'filter', label: 'Lọc' },
    { value: 'electrical', label: 'Điện' },
    { value: 'suspension', label: 'Hệ thống treo' },
    { value: 'tire', label: 'Lốp xe' },
    { value: 'body', label: 'Thân xe' },
    { value: 'other', label: 'Khác' },
  ];

  const formatCurrency = (val) => {
    if (!val) return '';
    return new Intl.NumberFormat('vi-VN').format(val);
  };

  const totalValue = (value.quantity || 0) * (value.unit_price || 0);

  return (
    <form onSubmit={handleSubmit}>
      <div className="row g-3">
        {/* Vehicle ID - Dropdown */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Phương tiện</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Truck size={16} className="text-secondary" />
            </span>
            <select
              className="form-select"
              value={value.vehicle_id || ''}
              onChange={(e) => handleChange('vehicle_id', e)}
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
              Đang tải...
            </div>
          )}
        </div>

        {/* Maintenance ID */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Mã bảo trì</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Hash size={16} className="text-secondary" />
            </span>
            <input
              type="number"
              className="form-control"
              value={value.maintenance_id || ''}
              onChange={(e) => handleChange('maintenance_id', e)}
              placeholder="Không bắt buộc"
            />
          </div>
        </div>

        {/* Name */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">
            Tên phụ tùng <span className="text-danger">*</span>
          </label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Package size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className={`form-control ${showError('name') ? 'is-invalid' : ''}`}
              value={value.name || ''}
              onChange={(e) => handleChange('name', e)}
              onBlur={() => handleBlur('name')}
              required
            />
          </div>
          {showError('name') && <div className="invalid-feedback">{errors.name}</div>}
        </div>

        {/* Part Number */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Mã phụ tùng</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Hash size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className="form-control"
              value={value.part_number || ''}
              onChange={(e) => handleChange('part_number', e)}
            />
          </div>
        </div>

        {/* Category */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Danh mục</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Tag size={16} className="text-secondary" />
            </span>
            <select
              className="form-select"
              value={value.category || ''}
              onChange={(e) => handleChange('category', e)}
            >
              {categoryOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quantity */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Số lượng</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Box size={16} className="text-secondary" />
            </span>
            <input
              type="number"
              min="0"
              className={`form-control ${showError('quantity') ? 'is-invalid' : ''}`}
              value={value.quantity || 0}
              onChange={(e) => handleChange('quantity', e)}
              onBlur={() => handleBlur('quantity')}
            />
          </div>
          {showError('quantity') && <div className="invalid-feedback">{errors.quantity}</div>}
        </div>

        {/* Min Quantity */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Tồn kho tối thiểu</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <AlertCircle size={16} className="text-secondary" />
            </span>
            <input
              type="number"
              min="0"
              className={`form-control ${showError('min_quantity') ? 'is-invalid' : ''}`}
              value={value.min_quantity || 0}
              onChange={(e) => handleChange('min_quantity', e)}
              onBlur={() => handleBlur('min_quantity')}
            />
          </div>
          {showError('min_quantity') && <div className="invalid-feedback">{errors.min_quantity}</div>}
          {value.min_quantity > 0 && value.quantity <= value.min_quantity && (
            <div className="form-text text-warning">
              ⚠️ Sắp hết hàng!
            </div>
          )}
        </div>

        {/* Unit Price */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Đơn giá (VNĐ)</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <DollarSign size={16} className="text-secondary" />
            </span>
            <input
              type="number"
              min="0"
              step="1000"
              className={`form-control ${showError('unit_price') ? 'is-invalid' : ''}`}
              value={value.unit_price || ''}
              onChange={(e) => handleChange('unit_price', e)}
              onBlur={() => handleBlur('unit_price')}
            />
          </div>
          {showError('unit_price') && <div className="invalid-feedback">{errors.unit_price}</div>}
          {value.unit_price > 0 && (
            <div className="form-text text-success">
              ~ {formatCurrency(value.unit_price)} VNĐ
            </div>
          )}
        </div>

        {/* Total Value */}
        {value.quantity > 0 && value.unit_price > 0 && (
          <div className="col-md-6">
            <label className="form-label fw-semibold">Thành tiền</label>
            <div className="input-group">
              <span className="input-group-text bg-light">
                <DollarSign size={16} className="text-secondary" />
              </span>
              <input
                type="text"
                className="form-control bg-light"
                value={formatCurrency(totalValue)}
                disabled
                readOnly
              />
            </div>
          </div>
        )}

        {/* Supplier */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Nhà cung cấp</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Truck size={16} className="text-secondary" />
            </span>
            <input
              type="text"
              className="form-control"
              value={value.supplier || ''}
              onChange={(e) => handleChange('supplier', e)}
            />
          </div>
        </div>

        {/* Installed Date */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Ngày lắp đặt</label>
          <div className="input-group">
            <span className="input-group-text bg-light">
              <Calendar size={16} className="text-secondary" />
            </span>
            <input
              type="date"
              className="form-control"
              value={value.installed_date || ''}
              onChange={(e) => handleChange('installed_date', e)}
            />
          </div>
        </div>

        {/* Status */}
        <div className="col-md-6">
          <label className="form-label fw-semibold">Trạng thái</label>
          <select
            className="form-select"
            value={value.status || 'available'}
            onChange={(e) => handleChange('status', e)}
          >
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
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
                  <Package size={16} className="me-2" />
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