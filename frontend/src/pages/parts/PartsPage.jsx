import { useEffect, useState, useCallback } from 'react';
import { partApi } from '../../api/partApi';
import { vehicleApi } from '../../api/vehicleApi';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import PartForm from '../../components/forms/PartForm';
import { normalizeListPayload, formatCurrency, formatDate, formatDateTime, formatNumber } from '../../utils/formatters';
import { PART_STATUS_LABELS, PART_STATUS_COLORS } from '../../constants/statuses';
import { useAuth } from '../../hooks/useAuth';
import { Plus, Search, RefreshCw, Trash2, Edit, Package, DollarSign, Tag, AlertCircle } from 'lucide-react';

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

export default function PartsPage() {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterVehicle, setFilterVehicle] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [vehicles, setVehicles] = useState([]);
  const [showLowStock, setShowLowStock] = useState(false);

  // Load vehicles for filter
  useEffect(() => {
    const loadVehicles = async () => {
      try {
        const response = await vehicleApi.getList({ limit: 100 });
        const vehicleData = response?.data || response;
        const vehicleList = Array.isArray(vehicleData) ? vehicleData : (vehicleData?.items || []);
        setVehicles(vehicleList);
      } catch (err) {
        console.error('Failed to load vehicles:', err);
        setVehicles([]);
      }
    };
    loadVehicles();
  }, []);

  const fetchData = useCallback(async (page = 1, search = keyword, status = filterStatus, category = filterCategory, vehicleId = filterVehicle, lowStock = showLowStock) => {
    setLoading(true);
    setError('');
    try {
      const params = { 
        page, 
        limit: 10, 
        keyword: search,
        ...(status && { status }),
        ...(category && { category }),
        ...(vehicleId && { vehicle_id: vehicleId }),
        ...(lowStock && { low_stock: true }),
      };
      const response = await partApi.getList(params);
      const data = normalizeListPayload(response);
      setRows(data.items);
      setMeta(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [keyword, filterStatus, filterCategory, filterVehicle, showLowStock]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const handleFieldChange = (name, value) => {
    setForm(prev => ({ ...prev, [name]: value }));
  };

  // Mở Modal tạo mới
  const handleCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
    setError('');
    setSuccess('');
  };

  // Mở Modal chỉnh sửa
  const handleEdit = (row) => {
    setEditing(row);
    setForm({
      vehicle_id: row.vehicle_id || '',
      maintenance_id: row.maintenance_id || '',
      name: row.name || '',
      part_number: row.part_number || '',
      category: row.category || '',
      quantity: row.quantity || 1,
      unit_price: row.unit_price || '',
      supplier: row.supplier || '',
      installed_date: row.installed_date?.split('T')[0] || '',
      note: row.note || '',
      status: row.status || 'available',
      min_quantity: row.min_quantity || 0,
    });
    setOpen(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (row) => {
    if (!confirm(`Bạn có chắc muốn xóa phụ tùng "${row.name}"?`)) return;
    try {
      await partApi.remove(row.id);
      setSuccess('Xóa phụ tùng thành công');
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể xóa phụ tùng');
    }
  };

  const handleImport = async (row) => {
    const amount = prompt(`Nhập số lượng nhập kho cho "${row.name}":`, 1);
    if (!amount) return;
    try {
      await partApi.importStock(row.id, { amount: parseInt(amount), note: 'Nhập kho từ giao diện' });
      setSuccess(`Nhập kho ${amount} ${row.name} thành công`);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể nhập kho');
    }
  };

  const handleExport = async (row) => {
    const amount = prompt(`Nhập số lượng xuất kho cho "${row.name}":`, 1);
    if (!amount) return;
    try {
      await partApi.exportStock(row.id, { amount: parseInt(amount), note: 'Xuất kho từ giao diện' });
      setSuccess(`Xuất kho ${amount} ${row.name} thành công`);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể xuất kho');
    }
  };

  // Submit cho cả tạo mới và cập nhật
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editing) {
        await partApi.update(editing.id, form);
        setSuccess('Cập nhật phụ tùng thành công');
      } else {
        await partApi.create(form);
        setSuccess('Thêm phụ tùng thành công');
      }
      setOpen(false);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể lưu phụ tùng');
    }
  };

  const handleSearch = () => {
    fetchData(1);
  };

  const handleReset = () => {
    setKeyword('');
    setFilterStatus('');
    setFilterCategory('');
    setFilterVehicle('');
    setShowLowStock(false);
    fetchData(1, '', '', '', '', false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getVehicleName = (vehicleId) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return vehicle ? `${vehicle.name} (${vehicle.plate})` : `ID: ${vehicleId}`;
  };

  const statusFilters = [
    { value: '', label: 'Tất cả' },
    { value: 'available', label: 'Còn hàng' },
    { value: 'installed', label: 'Đã lắp đặt' },
    { value: 'damaged', label: 'Hư hỏng' },
    { value: 'replaced', label: 'Đã thay thế' },
    { value: 'out_of_stock', label: 'Hết hàng' },
  ];

  const categoryOptions = [
    { value: '', label: 'Tất cả danh mục' },
    { value: 'engine', label: 'Động cơ' },
    { value: 'brake', label: 'Phanh' },
    { value: 'filter', label: 'Lọc' },
    { value: 'electrical', label: 'Điện' },
    { value: 'suspension', label: 'Hệ thống treo' },
    { value: 'tire', label: 'Lốp xe' },
    { value: 'body', label: 'Thân xe' },
    { value: 'other', label: 'Khác' },
  ];

  const columns = [
    { key: 'id', title: 'ID', width: 70 },
    { key: 'name', title: 'Tên phụ tùng' },
    { key: 'part_number', title: 'Mã số', width: 120 },
    { key: 'category', title: 'Danh mục', render: (row) => categoryOptions.find(c => c.value === row.category)?.label || row.category || '-' },
    { 
      key: 'vehicle_name', 
      title: 'Phương tiện', 
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <Tag size={14} className="text-secondary" />
          <span>{row.vehicle_name || getVehicleName(row.vehicle_id)}</span>
        </div>
      ),
    },
    { 
      key: 'quantity', 
      title: 'Số lượng', 
      render: (row) => (
        <span className={row.quantity <= row.min_quantity ? 'text-warning fw-bold' : ''}>
          {formatNumber(row.quantity)}
          {row.min_quantity > 0 && row.quantity <= row.min_quantity && <AlertCircle size={14} className="ms-1 text-warning" />}
        </span>
      ),
    },
    { 
      key: 'unit_price', 
      title: 'Đơn giá', 
      render: (row) => (
        <div className="d-flex align-items-center gap-1">
          <DollarSign size={14} className="text-secondary" />
          <span>{formatCurrency(row.unit_price)}</span>
        </div>
      ),
    },
    { 
      key: 'total_value', 
      title: 'Thành tiền', 
      render: (row) => (
        <span className="fw-semibold">{formatCurrency((row.quantity || 0) * (row.unit_price || 0))}</span>
      ),
    },
    { 
      key: 'status', 
      title: 'Trạng thái', 
      render: (row) => (
        <StatusBadge 
          value={row.status} 
          label={PART_STATUS_LABELS[row.status]}
          color={PART_STATUS_COLORS[row.status]}
          size="sm"
        />
      ),
    },
    { 
      key: 'actions', 
      title: 'Thao tác', 
      width: 220,
      render: (row) => (
        <div className="d-flex gap-2">
          <button 
            className="btn btn-sm btn-outline-warning" 
            onClick={() => handleEdit(row)} 
            title="Sửa"
          >
            <Edit size={14} />
          </button>
          {row.status === 'available' && (
            <>
              <button 
                className="btn btn-sm btn-outline-success" 
                onClick={() => handleImport(row)} 
                title="Nhập kho"
              >
                Nhập
              </button>
              <button 
                className="btn btn-sm btn-outline-info" 
                onClick={() => handleExport(row)} 
                title="Xuất kho"
              >
                Xuất
              </button>
            </>
          )}
          <button 
            className="btn btn-sm btn-outline-danger" 
            onClick={() => handleDelete(row)} 
            title="Xóa"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader 
        title="Quản lý phụ tùng" 
        subtitle="Quản lý kho phụ tùng và linh kiện"
        action={
          <button className="btn btn-primary" onClick={handleCreate}>
            <Plus size={16} className="me-1" />
            Thêm phụ tùng
          </button>
        }
      />

      {/* Filters */}
      <div className="card shadow-sm mb-4 border-0">
        <div className="card-body bg-light rounded-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-semibold text-secondary mb-1">Tìm kiếm</label>
              <input
                type="text"
                className="form-control"
                placeholder="Tên, mã số..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Trạng thái</label>
              <select 
                className="form-select" 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                {statusFilters.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Danh mục</label>
              <select 
                className="form-select" 
                value={filterCategory} 
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                {categoryOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold text-secondary mb-1">Phương tiện</label>
              <select 
                className="form-select" 
                value={filterVehicle} 
                onChange={(e) => setFilterVehicle(e.target.value)}
              >
                <option value="">Tất cả phương tiện</option>
                {vehicles.map(vehicle => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.name} ({vehicle.plate})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <div className="d-flex gap-2">
                <button className="btn btn-primary w-100" onClick={handleSearch}>
                  <Search size={16} className="me-1" />
                  Tìm
                </button>
                <button className="btn btn-outline-secondary" onClick={handleReset} title="Xóa bộ lọc">
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
          </div>
          <div className="row mt-2">
            <div className="col-12">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="lowStockCheckbox"
                  checked={showLowStock}
                  onChange={(e) => setShowLowStock(e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="lowStockCheckbox">
                  Chỉ hiển thị phụ tùng sắp hết hàng
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
          ❌ {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}
      {success && (
        <div className="alert alert-success alert-dismissible fade show shadow-sm" role="alert">
          ✅ {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      {/* Info bar */}
      {!loading && rows.length > 0 && (
        <div className="d-flex justify-content-between align-items-center mb-3">
          <small className="text-secondary">
            📊 Hiển thị <strong>{rows.length}</strong> / <strong>{meta.totalItems}</strong> bản ghi
          </small>
        </div>
      )}

      {/* Data Table */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <DataTable
            loading={loading}
            rows={rows}
            columns={columns}
            emptyText="Không có dữ liệu phụ tùng"
          />
        </div>
      </div>

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="mt-4">
          <Pagination
            currentPage={meta.currentPage}
            totalPages={meta.totalPages}
            onPageChange={(page) => fetchData(page)}
            showPageInfo
          />
        </div>
      )}

      {/* Modal - Dùng cho cả Thêm mới và Chỉnh sửa */}
      <Modal
        open={open}
        title={editing ? 'Chỉnh sửa phụ tùng' : 'Thêm phụ tùng mới'}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <PartForm
          value={form}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          submitText={editing ? 'Cập nhật' : 'Tạo mới'}
          loading={loading}
        />
      </Modal>
    </div>
  );
}