import { useEffect, useState, useCallback } from 'react';
import { logApi } from '../../api/logApi';
import { userApi } from '../../api/userApi';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { normalizeListPayload, formatDateTime } from '../../utils/formatters';
import { ACTIVITY_LABELS } from '../../constants/activityTypes';
import { useAuth } from '../../hooks/useAuth';
import { Search, RefreshCw, Download, Filter, Calendar, User, Activity } from 'lucide-react';

export default function LogsPage() {
  const { isAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [filterUser, setFilterUser] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [exporting, setExporting] = useState(false);

  // Load users for filter (only admin)
  useEffect(() => {
    if (isAdmin) {
      const loadUsers = async () => {
        try {
          const response = await userApi.getList({ limit: 100 });
          let userList = [];
          if (response?.data) {
            userList = Array.isArray(response.data) ? response.data : (response.data?.items || []);
          } else if (Array.isArray(response)) {
            userList = response;
          } else if (response?.items) {
            userList = response.items;
          }
          setUsers(userList);
        } catch (err) {
          console.error('Failed to load users:', err);
          setUsers([]);
        }
      };
      loadUsers();
    }
  }, [isAdmin]);

  const fetchData = useCallback(async (page = 1, search = keyword, userId = filterUser, action = filterAction, start = startDate, end = endDate) => {
    setLoading(true);
    setError('');
    try {
      const params = { 
        page, 
        limit: 15,
        ...(search && { keyword: search }),
        ...(userId && { user_id: userId }),
        ...(action && { action }),
        ...(start && { start_date: start }),
        ...(end && { end_date: end }),
      };
      const response = await logApi.getList(params);
      const data = normalizeListPayload(response);
      setRows(data.items);
      setMeta(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [keyword, filterUser, filterAction, startDate, endDate]);

  useEffect(() => {
    fetchData(1);
  }, [fetchData]);

  const handleSearch = () => {
    fetchData(1);
  };

  const handleReset = () => {
    setKeyword('');
    setFilterUser('');
    setFilterAction('');
    setStartDate('');
    setEndDate('');
    fetchData(1, '', '', '', '', '');
  };

  const handleExport = async () => {
    if (!isAdmin) return;
    setExporting(true);
    try {
      await logApi.exportLogs({
        format: 'csv',
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        user_id: filterUser || undefined,
        action: filterAction || undefined,
      });
      setSuccess('Xuất file thành công');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Không thể xuất file');
    } finally {
      setExporting(false);
    }
  };

  const getActionLabel = (action) => {
    return ACTIVITY_LABELS[action] || action;
  };

  const uniqueActions = [...new Set(rows.map(row => row.action))].filter(Boolean);

  const columns = [
    { key: 'id', title: 'ID', width: 70 },
    { 
      key: 'action', 
      title: 'Hành động', 
      width: 150,
      render: (row) => (
        <StatusBadge 
          value={row.action} 
          label={getActionLabel(row.action)}
          size="sm"
        />
      ),
    },
    { 
      key: 'username', 
      title: 'Người dùng', 
      width: 150,
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <User size={14} className="text-secondary" />
          <span>{row.full_name || row.username || '-'}</span>
        </div>
      ),
    },
    { 
      key: 'vehicle_name', 
      title: 'Phương tiện', 
      width: 150,
      render: (row) => row.vehicle_name || row.vehicle_plate || '-',
    },
    { 
      key: 'description', 
      title: 'Mô tả', 
      render: (row) => (
        <div className="text-truncate" style={{ maxWidth: '300px' }} title={row.description}>
          {row.description || '-'}
        </div>
      ),
    },
    { 
      key: 'created_at', 
      title: 'Thời gian', 
      width: 180,
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <Calendar size={14} className="text-secondary" />
          <span>{formatDateTime(row.created_at)}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader 
        title="Nhật ký hoạt động" 
        subtitle="Theo dõi tất cả hoạt động trong hệ thống"
        action={
          isAdmin && (
            <button 
              className="btn btn-outline-primary" 
              onClick={handleExport}
              disabled={exporting}
            >
              <Download size={16} className="me-1" />
              {exporting ? 'Đang xuất...' : 'Xuất CSV'}
            </button>
          )
        }
      />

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

      {/* Filters */}
      <div className="card shadow-sm mb-4 border-0">
        <div className="card-body bg-light rounded-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-semibold text-secondary mb-1">
                <Search size={12} className="me-1" />
                Tìm kiếm
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Nhập nội dung..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            {isAdmin && (
              <>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold text-secondary mb-1">
                    <User size={12} className="me-1" />
                    Người dùng
                  </label>
                  <select 
                    className="form-select" 
                    value={filterUser} 
                    onChange={(e) => setFilterUser(e.target.value)}
                  >
                    <option value="">Tất cả</option>
                    {Array.isArray(users) && users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.full_name || user.username}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="col-md-2">
                  <label className="form-label small fw-semibold text-secondary mb-1">
                    <Activity size={12} className="me-1" />
                    Hành động
                  </label>
                  <select 
                    className="form-select" 
                    value={filterAction} 
                    onChange={(e) => setFilterAction(e.target.value)}
                  >
                    <option value="">Tất cả</option>
                    {uniqueActions.map(action => (
                      <option key={action} value={action}>
                        {getActionLabel(action)}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="col-md-2">
              <label className="form-label small fw-semibold text-secondary mb-1">
                <Calendar size={12} className="me-1" />
                Từ ngày
              </label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold text-secondary mb-1">
                <Calendar size={12} className="me-1" />
                Đến ngày
              </label>
              <input
                type="date"
                className="form-control"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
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
            emptyText="Không có dữ liệu nhật ký"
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
    </div>
  );
}