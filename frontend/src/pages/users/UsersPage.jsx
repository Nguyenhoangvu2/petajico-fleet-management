import { useEffect, useState, useCallback } from 'react';
import { userApi } from '../../api/userApi';
import { logApi } from '../../api/logApi';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import UserForm from '../../components/forms/UserForm';
import { normalizeListPayload, formatDateTime, formatRole } from '../../utils/formatters';
import { USER_STATUS_LABELS, USER_STATUS_COLORS } from '../../constants/statuses';
import { useAuth } from '../../hooks/useAuth';
import { Plus, Search, RefreshCw, Trash2, Edit, Eye, Lock, Key, UserCheck, UserX, Activity } from 'lucide-react';

const emptyForm = { 
  username: '', 
  password: '', 
  full_name: '', 
  email: '',
  phone: '',
  address: '',
  role: 'user',
  status: 'active'
};

export default function UsersPage() {
  const { isAdmin, user: currentUser } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showActivities, setShowActivities] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  const fetchData = useCallback(async (page = 1, search = keyword, role = filterRole, status = filterStatus) => {
    setLoading(true);
    setError('');
    try {
      const params = { 
        page, 
        limit: 10, 
        keyword: search,
        ...(role && { role }),
        ...(status && { status }),
      };
      const response = await userApi.getList(params);
      const data = normalizeListPayload(response);
      setRows(data.items);
      setMeta(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [keyword, filterRole, filterStatus]);

  useEffect(() => {
    if (isAdmin) {
      fetchData(1);
    }
  }, [isAdmin, fetchData]);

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
      username: row.username,
      password: '',
      full_name: row.full_name || '',
      email: row.email || '',
      phone: row.phone || '',
      address: row.address || '',
      role: row.role,
      status: row.status || 'active',
    });
    setOpen(true);
    setError('');
    setSuccess('');
  };

  const handleDelete = async (row) => {
    if (row.id === currentUser?.id) {
      alert('Bạn không thể xóa tài khoản của chính mình');
      return;
    }
    if (!confirm(`Bạn có chắc muốn xóa người dùng "${row.username}"?`)) return;
    try {
      await userApi.remove(row.id);
      setSuccess('Xóa người dùng thành công');
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể xóa người dùng');
    }
  };

  const handleToggleStatus = async (row) => {
    if (row.id === currentUser?.id) {
      alert('Bạn không thể thay đổi trạng thái tài khoản của chính mình');
      return;
    }
    const newStatus = row.status === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'active' ? 'mở khóa' : 'khóa';
    if (!confirm(`Bạn có chắc muốn ${action} tài khoản "${row.username}"?`)) return;
    try {
      await userApi.toggleStatus(row.id, { status: newStatus });
      setSuccess(`${action} tài khoản thành công`);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể thay đổi trạng thái');
    }
  };

  const handleResetPassword = async (row) => {
    if (!confirm(`Đặt lại mật khẩu cho "${row.username}"? Mật khẩu mới sẽ được gửi đến email.`)) return;
    try {
      await userApi.resetPassword(row.id, {});
      setSuccess(`Đã gửi email đặt lại mật khẩu cho ${row.username}`);
    } catch (err) {
      setError(err.message || 'Không thể đặt lại mật khẩu');
    }
  };

  const handleViewActivities = async (row) => {
    setSelectedUser(row);
    setShowActivities(true);
    setActivitiesLoading(true);
    try {
      const response = await logApi.getByUser(row.id, { limit: 20 });
      setActivities(response.data || []);
    } catch (err) {
      setError(err.message || 'Không thể tải hoạt động');
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const payload = { ...form };
    if (!payload.password) delete payload.password;
    
    try {
      if (editing) {
        await userApi.update(editing.id, payload);
        setSuccess('Cập nhật người dùng thành công');
      } else {
        await userApi.create(payload);
        setSuccess('Tạo người dùng thành công');
      }
      setOpen(false);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message || 'Không thể lưu người dùng');
    }
  };

  const handleSearch = () => {
    fetchData(1);
  };

  const handleReset = () => {
    setKeyword('');
    setFilterRole('');
    setFilterStatus('');
    fetchData(1, '', '', '');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const roleFilters = [
    { value: '', label: 'Tất cả' },
    { value: 'admin', label: 'Quản trị viên' },
    { value: 'user', label: 'Người dùng' },
  ];

  const statusFilters = [
    { value: '', label: 'Tất cả' },
    { value: 'active', label: 'Hoạt động' },
    { value: 'inactive', label: 'Đã khóa' },
  ];

  const columns = [
    { key: 'id', title: 'ID', width: 70 },
    { key: 'username', title: 'Tên đăng nhập' },
    { key: 'full_name', title: 'Họ và tên' },
    { key: 'email', title: 'Email' },
    { key: 'phone', title: 'Số điện thoại', width: 120 },
    { 
      key: 'role', 
      title: 'Vai trò', 
      width: 120,
      render: (row) => (
        <span className={`badge ${row.role === 'admin' ? 'bg-danger' : 'bg-info'}`}>
          {formatRole(row.role)}
        </span>
      ),
    },
    { 
      key: 'status', 
      title: 'Trạng thái', 
      width: 100,
      render: (row) => (
        <StatusBadge 
          value={row.status} 
          label={USER_STATUS_LABELS[row.status]}
          color={USER_STATUS_COLORS[row.status]}
          size="sm"
        />
      ),
    },
    { 
      key: 'created_at', 
      title: 'Ngày tạo', 
      width: 160,
      render: (row) => formatDateTime(row.created_at),
    },
    { 
      key: 'actions', 
      title: 'Thao tác', 
      width: 280,
      render: (row) => (
        <div className="d-flex gap-2 flex-wrap">
          <button 
            className="btn btn-sm btn-outline-warning" 
            onClick={() => handleEdit(row)} 
            title="Sửa"
          >
            <Edit size={14} />
          </button>
          <button 
            className="btn btn-sm btn-outline-info" 
            onClick={() => handleViewActivities(row)} 
            title="Hoạt động"
          >
            <Activity size={14} />
          </button>
          <button 
            className="btn btn-sm btn-outline-secondary" 
            onClick={() => handleResetPassword(row)} 
            title="Đặt lại mật khẩu"
          >
            <Key size={14} />
          </button>
          <button 
            className="btn btn-sm btn-outline-primary" 
            onClick={() => handleToggleStatus(row)} 
            title={row.status === 'active' ? 'Khóa' : 'Mở khóa'}
          >
            {row.status === 'active' ? <Lock size={14} /> : <UserCheck size={14} />}
          </button>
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

  if (!isAdmin) {
    return (
      <div className="container-fluid py-4">
        <div className="card shadow-sm border-0">
          <div className="card-body text-center py-5">
            <div className="display-1 mb-3">⚠️</div>
            <h3>Không có quyền truy cập</h3>
            <p className="text-muted">Bạn không có quyền xem trang này. Chỉ quản trị viên mới được truy cập.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <PageHeader 
        title="Quản lý người dùng" 
        subtitle="Quản lý tài khoản người dùng hệ thống"
        action={
          <button className="btn btn-primary" onClick={handleCreate}>
            <Plus size={16} className="me-1" />
            Thêm người dùng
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
                placeholder="Tên đăng nhập, email..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Vai trò</label>
              <select 
                className="form-select" 
                value={filterRole} 
                onChange={(e) => setFilterRole(e.target.value)}
              >
                {roleFilters.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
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
            <div className="col-md-4">
              <div className="d-flex gap-2">
                <button className="btn btn-primary w-100" onClick={handleSearch}>
                  <Search size={16} className="me-1" />
                  Tìm kiếm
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
            📊 Hiển thị <strong>{rows.length}</strong> / <strong>{meta.totalItems}</strong> người dùng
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
            emptyText="Không có dữ liệu người dùng"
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

      {/* User Form Modal */}
      <Modal
        open={open}
        title={editing ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <UserForm
          value={form}
          onChange={handleFieldChange}
          onSubmit={handleSubmit}
          submitText={editing ? 'Cập nhật' : 'Tạo mới'}
          loading={loading}
          isEdit={!!editing}
        />
      </Modal>

   {/* Activities Modal */}
<Modal
  open={showActivities}
  title={`Hoạt động của ${selectedUser?.full_name || selectedUser?.username}`}
  onClose={() => setShowActivities(false)}
  size="lg"
>
  {activitiesLoading ? (
    <div className="text-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-2 text-muted">Đang tải hoạt động...</p>
    </div>
  ) : !Array.isArray(activities) || activities.length === 0 ? (
    <div className="text-center py-5 text-muted">
      <Activity size={48} className="mb-3 opacity-25" />
      <p>Không có hoạt động nào</p>
    </div>
  ) : (
    <div className="activities-list" style={{ maxHeight: '500px', overflowY: 'auto' }}>
      {activities.map(activity => (
        <div key={activity.id} className="d-flex gap-3 p-3 border-bottom">
          <div className="flex-shrink-0">
            <div className="bg-light rounded-circle p-2">
              {activity.action === 'LOGIN' ? '🔑' : 
               activity.action === 'LOGOUT' ? '🚪' :
               activity.action === 'CREATE' ? '➕' :
               activity.action === 'UPDATE' ? '✏️' :
               activity.action === 'DELETE' ? '🗑️' : '📝'}
            </div>
          </div>
          <div className="flex-grow-1">
            <div className="fw-semibold">{activity.action}</div>
            <div className="small text-muted">{activity.description || '-'}</div>
            <div className="small text-secondary mt-1">{formatDateTime(activity.created_at)}</div>
          </div>
        </div>
      ))}
    </div>
  )}
</Modal>
    </div>
  );
}