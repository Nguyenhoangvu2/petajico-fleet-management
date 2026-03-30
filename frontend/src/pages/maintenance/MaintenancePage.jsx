import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { maintenanceApi } from '../../api/maintenanceApi';
import { vehicleApi } from '../../api/vehicleApi';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import MaintenanceForm from '../../components/forms/MaintenanceForm';
import { normalizeListPayload, formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { MAINTENANCE_STATUS_LABELS, MAINTENANCE_STATUS_COLORS, MAINTENANCE_TYPE_LABELS } from '../../constants/statuses';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../components/common/Toast';
import { Plus, Search, RefreshCw, Trash2, Edit, CheckCircle, Calendar, DollarSign, Tag } from 'lucide-react';

const emptyForm = { 
  vehicle_id: '', 
  title: '', 
  description: '', 
  cost: '', 
  maintenance_date: '', 
  status: 'pending',
  type: 'regular'
};

export default function MaintenancePage() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [vehicles, setVehicles] = useState([]);

  // Load vehicles for dropdown
  useEffect(() => {
    const loadVehicles = async () => {
      try {
        const response = await vehicleApi.getList({ limit: 100 });
        const vehicleData = response?.data || response;
        setVehicles(Array.isArray(vehicleData) ? vehicleData : vehicleData?.items || []);
      } catch (err) {
        console.error('Failed to load vehicles:', err);
        setVehicles([]);
      }
    };
    loadVehicles();
  }, []);

  const fetchData = useCallback(async (page = 1, search = keyword, status = filterStatus, type = filterType) => {
    setLoading(true);
    setError('');
    try {
      const params = { 
        page, 
        limit: 10, 
        keyword: search,
        ...(status && { status }),
        ...(type && { type }),
      };
      const response = await maintenanceApi.getList(params);
      const data = normalizeListPayload(response);
      setRows(data.items);
      setMeta(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu');
      toast.error(err.message || 'Không thể tải dữ liệu');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [keyword, filterStatus, filterType, toast]);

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
      vehicle_id: row.vehicle_id,
      title: row.title,
      description: row.description || '',
      cost: row.cost,
      maintenance_date: row.maintenance_date?.split('T')[0] || '',
      status: row.status || 'pending',
      type: row.type || 'regular',
    });
    setOpen(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (row) => {
    if (!confirm(`Bạn có chắc muốn xóa lịch bảo trì "${row.title}"?`)) return;
    try {
      await maintenanceApi.remove(row.id);
      toast.success('Xóa lịch bảo trì thành công');
      setSuccess('Xóa lịch bảo trì thành công');
      fetchData(meta.currentPage);
    } catch (err) {
      toast.error(err.message || 'Không thể xóa lịch bảo trì');
      setError(err.message || 'Không thể xóa lịch bảo trì');
    }
  };

  const handleComplete = async (row) => {
    if (!confirm(`Xác nhận hoàn thành bảo trì "${row.title}"?`)) return;
    try {
      await maintenanceApi.complete(row.id, { completed_date: new Date().toISOString().split('T')[0] });
      toast.success('Hoàn thành bảo trì thành công');
      setSuccess('Hoàn thành bảo trì thành công');
      fetchData(meta.currentPage);
    } catch (err) {
      toast.error(err.message || 'Không thể hoàn thành bảo trì');
      setError(err.message || 'Không thể hoàn thành bảo trì');
    }
  };

  // Submit cho cả tạo mới và cập nhật
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editing) {
        await maintenanceApi.update(editing.id, form);
        toast.success('Cập nhật lịch bảo trì thành công');
        setSuccess('Cập nhật lịch bảo trì thành công');
      } else {
        await maintenanceApi.create(form);
        toast.success('Thêm lịch bảo trì thành công');
        setSuccess('Thêm lịch bảo trì thành công');
      }
      setOpen(false);
      fetchData(meta.currentPage);
    } catch (err) {
      toast.error(err.message || 'Không thể lưu lịch bảo trì');
      setError(err.message || 'Không thể lưu lịch bảo trì');
    }
  };

  const handleSearch = () => {
    fetchData(1, keyword, filterStatus, filterType);
  };

  const handleReset = () => {
    setKeyword('');
    setFilterStatus('');
    setFilterType('');
    fetchData(1, '', '', '');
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
    { value: 'pending', label: 'Chờ thực hiện' },
    { value: 'in_progress', label: 'Đang thực hiện' },
    { value: 'completed', label: 'Hoàn thành' },
    { value: 'cancelled', label: 'Đã hủy' },
  ];

  const typeFilters = [
    { value: '', label: 'Tất cả' },
    { value: 'regular', label: 'Bảo trì định kỳ' },
    { value: 'emergency', label: 'Bảo trì khẩn cấp' },
    { value: 'repair', label: 'Sửa chữa' },
  ];

  const columns = [
    { key: 'id', title: 'ID', width: 70 },
    { key: 'title', title: 'Tiêu đề' },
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
      key: 'type', 
      title: 'Loại', 
      width: 130,
      render: (row) => (
        <span className={`badge ${row.type === 'emergency' ? 'bg-danger' : row.type === 'repair' ? 'bg-warning text-dark' : 'bg-info'}`}>
          {MAINTENANCE_TYPE_LABELS[row.type] || row.type || '-'}
        </span>
      ),
    },
    { 
      key: 'cost', 
      title: 'Chi phí', 
      width: 120,
      render: (row) => (
        <div className="d-flex align-items-center gap-1">
          <DollarSign size={14} className="text-secondary" />
          <span className="fw-semibold">{formatCurrency(row.cost)}</span>
        </div>
      ),
    },
    { 
      key: 'maintenance_date', 
      title: 'Ngày bảo trì', 
      width: 110,
      render: (row) => (
        <div className="d-flex align-items-center gap-1">
          <Calendar size={14} className="text-secondary" />
          <span>{formatDate(row.maintenance_date)}</span>
        </div>
      ),
    },
    { 
      key: 'status', 
      title: 'Trạng thái', 
      width: 120,
      render: (row) => (
        <StatusBadge 
          value={row.status} 
          label={MAINTENANCE_STATUS_LABELS[row.status]}
          color={MAINTENANCE_STATUS_COLORS[row.status]}
          size="sm"
        />
      ),
    },
    { 
      key: 'actions', 
      title: 'Thao tác', 
      width: 180,
      render: (row) => (
        <div className="d-flex gap-2">
          <button 
            className="btn btn-sm btn-outline-warning" 
            onClick={() => handleEdit(row)} 
            title="Sửa"
          >
            <Edit size={14} />
          </button>
          {row.status !== 'completed' && row.status !== 'cancelled' && (
            <button 
              className="btn btn-sm btn-outline-success" 
              onClick={() => handleComplete(row)} 
              title="Hoàn thành"
            >
              <CheckCircle size={14} />
            </button>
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
        title="Quản lý bảo trì" 
        subtitle="Theo dõi và quản lý lịch bảo trì phương tiện"
        action={
          <button className="btn btn-primary" onClick={handleCreate}>
            <Plus size={16} className="me-1" />
            Thêm bảo trì
          </button>
        }
      />

      {/* Filters */}
      <div className="card shadow-sm mb-4 border-0">
        <div className="card-body bg-light rounded-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-semibold text-secondary mb-1">Tìm kiếm</label>
              <input
                type="text"
                className="form-control"
                placeholder="Nhập tiêu đề..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <div className="col-md-3">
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
            <div className="col-md-3">
              <label className="form-label small fw-semibold text-secondary mb-1">Loại bảo trì</label>
              <select 
                className="form-select" 
                value={filterType} 
                onChange={(e) => setFilterType(e.target.value)}
              >
                {typeFilters.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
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
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
          <span className="fw-bold">❌ Lỗi!</span> {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}
      {success && (
        <div className="alert alert-success alert-dismissible fade show shadow-sm" role="alert">
          <span className="fw-bold">✅ Thành công!</span> {success}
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
            emptyText="Không có dữ liệu bảo trì"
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
        title={editing ? 'Chỉnh sửa lịch bảo trì' : 'Thêm lịch bảo trì mới'}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <MaintenanceForm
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