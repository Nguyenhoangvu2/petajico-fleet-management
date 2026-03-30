import { useEffect, useState } from 'react';
import { assignmentApi } from '../../api/assignmentApi';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import AssignmentForm from '../../components/forms/AssignmentForm';
import { normalizeListPayload, formatDate } from '../../utils/formatters';
import { ASSIGNMENT_STATUS_LABELS, ASSIGNMENT_STATUS_COLORS } from '../../constants/statuses';

const emptyForm = { vehicle_id: '', user_id: '', assigned_date: '', note: '', status: 'pending' };

export default function AssignmentsPage() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async (page = 1, search = keyword) => {
    setLoading(true);
    try {
      const response = await assignmentApi.getList({ page, limit: 10, keyword: search });
      const data = normalizeListPayload(response);
      setRows(data.items);
      setMeta(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(1, ''); }, []);

  const onField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));
  const onCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const onEdit = (row) => { setEditing(row); setForm({ ...row, assigned_date: row.assigned_date?.split('T')[0] || '' }); setOpen(true); };
  const onDelete = async (row) => { if (!confirm('Bạn có chắc muốn xóa phân công này?')) return; await assignmentApi.remove(row.id); fetchData(meta.currentPage); };
  const onSubmit = async (e) => { 
    e.preventDefault(); 
    try {
      if (editing) await assignmentApi.update(editing.id, form);
      else await assignmentApi.create(form);
      setOpen(false);
      fetchData(meta.currentPage);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container-fluid py-4">
      <PageHeader 
        title="Quản lý phân công" 
        subtitle="Phân công xe cho người dùng"
        action={
          <button className="btn btn-primary" onClick={onCreate}>
            + Thêm phân công
          </button>
        }
      />

      <div className="card shadow-sm mb-4 border-0">
        <div className="card-body bg-light rounded-3">
          <div className="row g-2 align-items-end">
            <div className="col-md-8">
              <label className="form-label small fw-semibold text-secondary mb-1">Tìm kiếm</label>
              <input
                type="text"
                className="form-control"
                placeholder="Tìm kiếm theo phương tiện, người dùng..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="col-md-4">
              <div className="d-flex gap-2">
                <button className="btn btn-primary w-100" onClick={() => fetchData(1, keyword)}>
                  🔍 Tìm kiếm
                </button>
                <button className="btn btn-outline-secondary" onClick={() => { setKeyword(''); fetchData(1, ''); }}>
                  🔄
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <DataTable
            loading={loading}
            rows={rows}
            columns={[
              { key: 'id', title: 'ID', width: 70 },
              { key: 'vehicle_name', title: 'Phương tiện', render: (row) => row.vehicle_name || row.vehicle_id },
              { key: 'username', title: 'Người dùng', render: (row) => row.full_name || row.username || row.user_id },
              { key: 'assigned_date', title: 'Ngày phân công', render: (row) => formatDate(row.assigned_date) },
              { 
                key: 'status', 
                title: 'Trạng thái', 
                render: (row) => (
                  <StatusBadge 
                    value={row.status} 
                    label={ASSIGNMENT_STATUS_LABELS[row.status]}
                    color={ASSIGNMENT_STATUS_COLORS[row.status]}
                  />
                )
              },
              { 
                key: 'actions', 
                title: 'Thao tác', 
                render: (row) => (
                  <div className="d-flex gap-2">
                    <button className="btn btn-sm btn-outline-warning" onClick={() => onEdit(row)}>Sửa</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(row)}>Xóa</button>
                  </div>
                )
              },
            ]}
            emptyText="Không có dữ liệu phân công"
          />
        </div>
      </div>

      <div className="mt-4">
        <Pagination
          currentPage={meta.currentPage}
          totalPages={meta.totalPages}
          onPageChange={(page) => fetchData(page)}
          showPageInfo
        />
      </div>

      <Modal
        open={open}
        title={editing ? 'Chỉnh sửa phân công' : 'Thêm phân công mới'}
        onClose={() => setOpen(false)}
        size="lg"
      >
        <AssignmentForm
          value={form}
          onChange={onField}
          onSubmit={onSubmit}
          submitText={editing ? 'Cập nhật' : 'Tạo mới'}
          loading={loading}
        />
      </Modal>
    </div>
  );
}