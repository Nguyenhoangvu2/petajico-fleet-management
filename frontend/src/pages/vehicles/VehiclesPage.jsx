import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { vehicleApi } from '../../api/vehicleApi';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import VehicleForm from '../../components/forms/VehicleForm';
import { normalizeListPayload, formatDate } from '../../utils/formatters';
import { VEHICLE_STATUS_LABELS, VEHICLE_STATUS_COLORS } from '../../constants/statuses';
import { useAuth } from '../../hooks/useAuth';
import { Plus, Search, RefreshCw, Trash2, Edit, Eye } from 'lucide-react';

const emptyForm = { 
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

export default function VehiclesPage() {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = useCallback(async (page = 1, search = keyword, status = filterStatus) => {
    setLoading(true);
    setError('');
    try {
      const params = { 
        page, 
        limit: 10, 
        keyword: search,
        ...(status && { status })
      };
      const response = await vehicleApi.getList(params);
      const data = normalizeListPayload(response);
      setRows(data.items);
      setMeta(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [keyword, filterStatus]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const handleFieldChange = (name, value) => {
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
    setError('');
    setSuccess('');
  };

  const handleEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name,
      plate: row.plate,
      type: row.type || '',
      model: row.model || '',
      brand: row.brand || '',
      year: row.year || '',
      color: row.color || '',
      capacity: row.capacity || '',
      status: row.status || 'available',
      note: row.note || '',
    });
    setOpen(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (row) => {
    if (!confirm(`Bạn có chắc muốn xóa phương tiện "${row.name}" (${row.plate})?`)) return;
    try {
      await vehicleApi.remove(row.id);
      setSuccess('Xóa phương tiện thành công');
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể xóa phương tiện');
    }
  };

  const handleToggleStatus = async (row) => {
    const newStatus = row.status === 'active' ? 'maintenance' : 'active';
    const action = newStatus === 'active' ? 'kích hoạt' : 'chuyển sang bảo trì';
    if (!confirm(`Bạn có chắc muốn ${action} phương tiện "${row.name}"?`)) return;
    try {
      await vehicleApi.updateStatus(row.id, { status: newStatus });
      setSuccess(`${action} phương tiện thành công`);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể thay đổi trạng thái');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const payload = { 
      ...form, 
      year: form.year || null, 
      capacity: form.capacity || null 
    };
    
    try {
      if (editing) {
        await vehicleApi.update(editing.id, payload);
        setSuccess('Cập nhật phương tiện thành công');
      } else {
        await vehicleApi.create(payload);
        setSuccess('Thêm phương tiện thành công');
      }
      setOpen(false);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể lưu phương tiện');
    }
  };

  const handleSearch = () => {
    fetchData(1);
  };

  const handleReset = () => {
    setKeyword('');
    setFilterStatus('');
    fetchData(1, '', '');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const statusFilters = [
    { value: '', label: 'Tất cả' },
    { value: 'available', label: 'Có sẵn' },
    { value: 'active', label: 'Đang hoạt động' },
    { value: 'assigned', label: 'Đã phân công' },
    { value: 'maintenance', label: 'Đang bảo trì' },
    { value: 'repairing', label: 'Đang sửa chữa' },
    { value: 'inactive', label: 'Ngừng hoạt động' },
  ];

  const columns = [
    { key: 'id', title: 'ID', width: 70 },
    { key: 'name', title: 'Tên phương tiện' },
    { key: 'plate', title: 'Biển số', width: 120 },
    { key: 'brand', title: 'Hãng', width: 100 },
    { key: 'model', title: 'Model', width: 100 },
    { key: 'year', title: 'Năm', width: 80 },
    { 
      key: 'status', 
      title: 'Trạng thái', 
      width: 120,
      render: (row) => (
        <StatusBadge 
          value={row.status} 
          label={VEHICLE_STATUS_LABELS[row.status]}
          color={VEHICLE_STATUS_COLORS[row.status]}
        />
      ),
    },
    { 
      key: 'updated_at', 
      title: 'Cập nhật', 
      width: 120,
      render: (row) => formatDate(row.updated_at),
    },
    { 
      key: 'actions', 
      title: 'Thao tác', 
      width: 200,
      render: (row) => (
        <div className="d-flex gap-2">
          <Link to={`/vehicles/${row.id}`} className="btn btn-sm btn-outline-primary" title="Chi tiết">
            <Eye size={14} />
          </Link>
          <button className="btn btn-sm btn-outline-warning" onClick={() => handleEdit(row)} title="Sửa">
            <Edit size={14} />
          </button>
          {isAdmin && (
            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(row)} title="Xóa">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-3">
      <PageHeader 
        title="Quản lý phương tiện" 
        subtitle="Quản lý danh sách phương tiện trong hệ thống"
        action={
          <button className="btn btn-primary" onClick={handleCreate}>
            <Plus size={16} className="me-1" />
            Thêm phương tiện
          </button>
        }
      />

      {/* Filters */}
      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control"
                placeholder="Tìm kiếm theo tên, biển số..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <div className="col-md-3">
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
            <div className="col-md-auto">
              <button className="btn btn-primary" onClick={handleSearch}>
                <Search size={16} className="me-1" />
                Tìm kiếm
              </button>
              <button className="btn btn-outline-secondary ms-2" onClick={handleReset}>
                <RefreshCw size={16} className="me-1" />
                Xóa bộ lọc
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          ❌ {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}
      {success && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          ✅ {success}
          <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
        </div>
      )}

      {/* Info bar */}
      {!loading && rows.length > 0 && (
        <div className="d-flex justify-content-between align-items-center mb-2">
          <small className="text-muted">
            📊 Hiển thị {rows.length} / {meta.totalItems} phương tiện
          </small>
        </div>
      )}

      <DataTable
        loading={loading}
        rows={rows}
        columns={columns}
        emptyText="Không có dữ liệu phương tiện"
      />

      {meta.totalPages > 1 && (
        <div className="mt-3">
          <Pagination
            currentPage={meta.currentPage}
            totalPages={meta.totalPages}
            onPageChange={(page) => fetchData(page)}
            showPageInfo
          />
        </div>
      )}

      <Modal
        open={open}
        title={editing ? 'Chỉnh sửa phương tiện' : 'Thêm phương tiện mới'}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <VehicleForm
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