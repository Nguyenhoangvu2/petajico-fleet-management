import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vehicleApi } from '../../api/vehicleApi';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { VEHICLE_STATUS_LABELS, MAINTENANCE_STATUS_LABELS, PART_STATUS_LABELS } from '../../constants/statuses';
import { useAuth } from '../../hooks/useAuth';
import { 
  ArrowLeft, 
  Edit, 
  Car, 
  Wrench, 
  Cog, 
  ClipboardList, 
  Activity,
  Calendar,
  DollarSign,
  User,
  Mail,
  Phone,
  MapPin,
  Hash,
  Tag,
  Package,
  AlertCircle
} from 'lucide-react';

function Section({ title, icon: Icon, children, action }) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <h5 className="mb-0 d-flex align-items-center gap-2">
          <Icon size={18} />
          {title}
        </h5>
        {action && <div>{action}</div>}
      </div>
      <div className="card-body">
        {children}
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon: Icon }) {
  return (
    <div className="row mb-2">
      <div className="col-sm-4 text-muted">
        {Icon && <Icon size={14} className="me-1" />}
        {label}
      </div>
      <div className="col-sm-8 fw-medium">{value || '-'}</div>
    </div>
  );
}

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await vehicleApi.getDetail(id);
        // Xử lý response có thể là { data: {...} } hoặc trực tiếp {...}
        const detailData = response?.data || response;
        setData(detailData);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message || 'Không thể tải thông tin phương tiện');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleEdit = () => {
    navigate(`/vehicles/${id}/edit`);
  };

  const handleAssign = () => {
    navigate(`/vehicles/${id}/assign`);
  };

  const handleAddMaintenance = () => {
    navigate(`/maintenance/create?vehicle_id=${id}`);
  };

  const handleAddPart = () => {
    navigate(`/parts/create?vehicle_id=${id}`);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-50">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2 text-muted">Đang tải thông tin phương tiện...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-3">
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <span>❌ {error}</span>
          <button className="btn btn-sm btn-outline-danger" onClick={() => navigate('/vehicles')}>
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  // Xử lý dữ liệu an toàn
  const vehicle = data?.vehicle || data || {};
  const maintenances = data?.maintenances || [];
  const parts = data?.parts || [];
  const assignments = data?.assignments || [];
  const logs = data?.activity_logs || data?.logs || [];

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <button className="btn btn-outline-secondary" onClick={() => navigate('/vehicles')}>
          <ArrowLeft size={16} className="me-1" />
          Quay lại
        </button>
        
        
      </div>

      {/* Thông tin cơ bản */}
      <Section title="Thông tin phương tiện" icon={Car}>
        <div className="row">
          <div className="col-md-6">
            <InfoRow label="Tên phương tiện" value={vehicle.name} icon={Tag} />
            <InfoRow label="Biển số xe" value={vehicle.plate} icon={Hash} />
            <InfoRow label="Loại xe" value={vehicle.type} />
            <InfoRow label="Hãng xe" value={vehicle.brand} />
            <InfoRow label="Model" value={vehicle.model} />
            <InfoRow label="Màu sắc" value={vehicle.color} />
          </div>
          <div className="col-md-6">
            <InfoRow label="Năm sản xuất" value={vehicle.year} icon={Calendar} />
            <InfoRow label="Sức chứa" value={vehicle.capacity ? `${vehicle.capacity} người` : '-'} />
            <InfoRow 
              label="Trạng thái" 
              value={<StatusBadge value={vehicle.status} label={VEHICLE_STATUS_LABELS[vehicle.status]} />} 
            />
            <InfoRow label="Ngày tạo" value={formatDateTime(vehicle.created_at)} />
            <InfoRow label="Cập nhật lần cuối" value={formatDateTime(vehicle.updated_at)} />
            <InfoRow label="Ghi chú" value={vehicle.note} />
          </div>
        </div>
      </Section>

      {/* Đang được sử dụng bởi */}
      {assignments.filter(a => a.status === 'active').length > 0 && (
        <Section title="Đang được sử dụng bởi" icon={User}>
          {assignments.filter(a => a.status === 'active').map((item) => (
            <div key={item.id} className="d-flex align-items-center gap-3 p-3 bg-light rounded">
              <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white" style={{ width: '48px', height: '48px' }}>
                {item.full_name?.[0] || item.username?.[0] || 'U'}
              </div>
              <div>
                <strong>{item.full_name || item.username || `ID: ${item.user_id}`}</strong>
                <div className="text-muted small">
                  Phân công từ {formatDate(item.assigned_date)}
                  {item.end_date ? ` đến ${formatDate(item.end_date)}` : ''}
                </div>
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* Lịch sử bảo trì */}
      <Section 
        title="Lịch sử bảo trì" 
        icon={Wrench}
      >
        {maintenances.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Tiêu đề</th>
                  <th>Ngày bảo trì</th>
                  <th>Chi phí</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {maintenances.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.title}</strong><br /><small className="text-muted">{item.description}</small></td>
                    <td>{formatDate(item.maintenance_date)}</td>
                    <td>{formatCurrency(item.cost)}</td>
                    <td><StatusBadge value={item.status} label={MAINTENANCE_STATUS_LABELS[item.status]} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-4 text-muted">
            <Wrench size={32} className="mb-2 opacity-25" />
            <p>Chưa có lịch bảo trì nào</p>
            
          </div>
        )}
      </Section>

      {/* Phụ tùng */}
      <Section 
        title="Phụ tùng đã sử dụng" 
        icon={Package}
       
      >
        {parts.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Tên phụ tùng</th>
                  <th>Mã số</th>
                  <th>Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong><br /><small className="text-muted">{item.supplier}</small></td>
                    <td>{item.part_number || '-'}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.unit_price)}</td>
                    <td><StatusBadge value={item.status} label={PART_STATUS_LABELS[item.status]} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-4 text-muted">
            <Package size={32} className="mb-2 opacity-25" />
            <p>Chưa có phụ tùng nào</p>
           
          </div>
        )}
      </Section>

      {/* Lịch sử phân công */}
      <Section title="Lịch sử phân công" icon={ClipboardList}>
        {assignments.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Người dùng</th>
                  <th>Ngày phân công</th>
                  <th>Ngày kết thúc</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((item) => (
                  <tr key={item.id}>
                    <td>{item.full_name || item.username || `ID: ${item.user_id}`}</td>
                    <td>{formatDate(item.assigned_date)}</td>
                    <td>{item.end_date ? formatDate(item.end_date) : '-'}</td>
                    <td><StatusBadge value={item.status} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-4 text-muted">
            <ClipboardList size={32} className="mb-2 opacity-25" />
            <p>Chưa có lịch sử phân công</p>
          </div>
        )}
      </Section>

      {/* Nhật ký hoạt động */}
      <Section title="Nhật ký hoạt động" icon={Activity}>
        {logs.length > 0 ? (
          <div className="timeline">
            {logs.slice(0, 10).map((item) => (
              <div key={item.id} className="d-flex gap-3 mb-3 pb-3 border-bottom">
                <div className="flex-shrink-0">
                  <div className="bg-light rounded-circle p-2">
                    {item.action === 'VEHICLE_CREATE' ? '➕' :
                     item.action === 'VEHICLE_UPDATE' ? '✏️' :
                     item.action === 'VEHICLE_DELETE' ? '🗑️' :
                     item.action === 'VEHICLE_ASSIGN' ? '📋' :
                     item.action === 'VEHICLE_UNASSIGN' ? '🔓' : '📝'}
                  </div>
                </div>
                <div className="flex-grow-1">
                  <div className="fw-bold">{item.action}</div>
                  <div className="text-muted small">{item.description}</div>
                  <div className="text-muted small mt-1">
                    {item.full_name || item.username || 'Hệ thống'} • {formatDateTime(item.created_at)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-muted">
            <Activity size={32} className="mb-2 opacity-25" />
            <p>Chưa có hoạt động nào</p>
          </div>
        )}
      </Section>
    </div>
  );
}