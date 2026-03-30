import { useEffect, useState, useCallback } from 'react';
import { dashboardApi } from '../../api/dashboardApi';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { 
  TrendingUp, 
  TrendingDown, 
  Car, 
  CheckCircle, 
  Wrench, 
  Users, 
  ClipboardList, 
  DollarSign,
  RefreshCw,
  Activity,
  Database,
  Server,
  HardDrive,
  BarChart3,
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function DashboardPage() {
  const { isAdmin, user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('week');
  const [chartType, setChartType] = useState('maintenance');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardApi.getOverview({ 
        range: timeRange,
        chart_type: chartType 
      });
      setData(response?.data || response);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [timeRange, chartType]);

  useEffect(() => { 
    fetchDashboard(); 
  }, [fetchDashboard]);

  const summary = data?.summary || {};
  const recentVehicles = data?.recent_vehicles || [];
  const recentMaintenances = data?.recent_maintenances || [];
  const recentLogs = data?.recent_logs || [];
  const chartData = data?.chart_data || { labels: [], values: [], total: 0 };
  const monthlyStats = data?.monthly_stats || [];

  const statCards = [
    { label: 'Tổng phương tiện', value: summary.total_vehicles || 0, icon: Car, color: 'primary', trend: summary.vehicles_trend },
    { label: 'Phương tiện hoạt động', value: summary.active_vehicles || 0, icon: CheckCircle, color: 'success', trend: summary.active_trend },
    { label: 'Đang bảo trì', value: summary.maintenance_vehicles || 0, icon: Wrench, color: 'warning', trend: summary.maintenance_trend },
    { label: 'Tổng người dùng', value: summary.total_users || 0, icon: Users, color: 'secondary', trend: summary.users_trend },
    { label: 'Phân công đang hoạt động', value: summary.active_assignments || 0, icon: ClipboardList, color: 'info', trend: summary.assignments_trend },
    { label: 'Chi phí bảo trì', value: formatCurrency(summary.total_maintenance_cost || 0), icon: DollarSign, color: 'danger', isCurrency: true },
  ];

  const visibleCards = isAdmin ? statCards : statCards.filter(card =>
    !card.label.includes('Tổng người dùng') && !card.label.includes('Chi phí bảo trì')
  );

  const timeRangeOptions = [
    { value: 'week', label: 'Tuần này' },
    { value: 'month', label: 'Tháng này' },
    { value: 'year', label: 'Năm nay' },
  ];

  const chartTypeOptions = [
    { value: 'maintenance', label: 'Bảo trì', icon: Wrench },
    { value: 'assignment', label: 'Phân công', icon: ClipboardList },
    { value: 'vehicle', label: 'Phương tiện', icon: Car },
  ];

  const maxValue = Math.max(...chartData.values, 1);
  
  const getBarColor = (index) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a'];
    return colors[index % colors.length];
  };

  // Hàm tính trung bình an toàn
  const calculateAverage = () => {
    const validValues = chartData.values.filter(v => v > 0);
    if (validValues.length === 0) return 0;
    return Math.round(chartData.total / validValues.length);
  };

  return (
    <div className="container-fluid py-3">
      <PageHeader
        title="Tổng quan"
        subtitle={`Xin chào, ${user?.full_name || user?.username || 'Người dùng'}! Chào mừng bạn quay trở lại.`}
        action={
          <div className="d-flex gap-2 flex-wrap">
            <div className="btn-group me-2 mb-2 mb-sm-0">
              {timeRangeOptions.map(opt => (
                <button
                  key={opt.value}
                  className={`btn btn-outline-primary btn-sm ${timeRange === opt.value ? 'active' : ''}`}
                  onClick={() => setTimeRange(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="btn-group">
              {chartTypeOptions.map(opt => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    className={`btn btn-outline-secondary btn-sm ${chartType === opt.value ? 'active' : ''}`}
                    onClick={() => setChartType(opt.value)}
                  >
                    <Icon size={14} className="me-1" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <button className="btn btn-sm btn-danger" onClick={fetchDashboard}>
            <RefreshCw size={14} className="me-1" />
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <div className="text-center my-5 py-5">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Đang tải dữ liệu...</p>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="row g-3 mb-4">
            {visibleCards.map((card, idx) => {
              const Icon = card.icon;
              const isPositive = card.trend > 0;
              const hasTrend = card.trend !== undefined && card.trend !== 0;
              return (
                <div className="col-sm-6 col-md-4 col-lg-3" key={idx}>
                  <div className="card h-100 shadow-sm border-start border-4 border-${card.color}">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className={`bg-${card.color} bg-opacity-10 p-2 rounded`}>
                          <Icon size={24} className={`text-${card.color}`} />
                        </div>
                        {hasTrend && (
                          <div className={`d-flex align-items-center gap-1 small fw-bold text-${isPositive ? 'success' : 'danger'}`}>
                            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                            <span>{Math.abs(card.trend)}%</span>
                          </div>
                        )}
                      </div>
                      <h6 className="text-muted mb-1 small">{card.label}</h6>
                      <h3 className="mb-0">{card.value}</h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chart Section */}
          {chartData.labels?.length > 0 && (
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap gap-2">
                <h5 className="mb-0">
                  <BarChart3 size={18} className="me-2" />
                  Biểu đồ hoạt động
                  <span className="badge bg-secondary ms-2">
                    {chartTypeOptions.find(opt => opt.value === chartType)?.label}
                  </span>
                </h5>
                <div className="text-muted small">
                  <Calendar size={14} className="me-1" />
                  {timeRangeOptions.find(opt => opt.value === timeRange)?.label}
                </div>
              </div>
              <div className="card-body">
                {chartData.values.every(v => v === 0) ? (
                  <div className="text-center py-5 text-muted">
                    <BarChart3 size={48} className="mb-3 opacity-25" />
                    <p>Chưa có dữ liệu cho khoảng thời gian này</p>
                  </div>
                ) : (
                  <>
                    {/* Bar Chart */}
                    <div className="d-flex align-items-end justify-content-between" style={{ height: '300px' }}>
                      {chartData.labels.map((label, idx) => {
                        const height = (chartData.values[idx] / maxValue) * 250;
                        const value = chartData.values[idx];
                        return (
                          <div key={idx} className="text-center flex-grow-1 mx-1">
                            <div className="mb-2 position-relative">
                              <div
                                className="rounded-top"
                                style={{ 
                                  height: `${height}px`, 
                                  width: '100%',
                                  backgroundColor: getBarColor(idx),
                                  transition: 'height 0.5s ease',
                                  cursor: 'pointer',
                                  position: 'relative',
                                  minHeight: value > 0 ? '4px' : '0'
                                }}
                              >
                                {value > 0 && (
                                  <span className="position-absolute top-0 start-50 translate-middle-x text-dark small fw-bold" style={{ marginTop: '-20px' }}>
                                    {value}
                                  </span>
                                )}
                              </div>
                            </div>
                            <small className="text-muted">{label}</small>
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Chart Summary */}
                    <div className="mt-4 pt-3 border-top">
                      <div className="row text-center">
                        <div className="col">
                          <div className="small text-muted">Tổng cộng</div>
                          <div className="fw-bold">{chartData.total || 0}</div>
                        </div>
                        <div className="col">
                          <div className="small text-muted">Trung bình</div>
                          <div className="fw-bold">{calculateAverage()}</div>
                        </div>
                        <div className="col">
                          <div className="small text-muted">Cao nhất</div>
                          <div className="fw-bold text-success">{Math.max(...chartData.values, 0)}</div>
                        </div>
                        <div className="col">
                          <div className="small text-muted">Thấp nhất</div>
                          <div className="fw-bold text-danger">{Math.min(...chartData.values, 0)}</div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Monthly Statistics */}
          {monthlyStats.length > 0 && (
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">
                  <Calendar size={18} className="me-2" />
                  Thống kê theo tháng
                </h5>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Tháng</th>
                        <th className="text-end">Số lượng</th>
                        <th className="text-end">Tổng chi phí</th>
                        <th className="text-end">Trung bình</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyStats.map((stat, idx) => (
                        <tr key={idx}>
                          <td className="fw-medium">{stat.month}</td>
                          <td className="text-end">{stat.count}</td>
                          <td className="text-end">{formatCurrency(stat.total_cost || 0)}</td>
                          <td className="text-end">{formatCurrency(stat.avg_cost || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Recent Lists */}
          <div className="row g-3 mb-4">
            {/* Recent Vehicles */}
            <div className="col-md-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <Car size={16} className="me-2" />
                    Phương tiện mới nhất
                  </h5>
                </div>
                <div className="list-group list-group-flush">
                  {recentVehicles.length > 0 ? (
                    recentVehicles.slice(0, 5).map(v => (
                      <div key={v.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{v.name}</strong>
                          <div className="small text-muted">{v.plate}</div>
                        </div>
                        <StatusBadge value={v.status} size="sm" />
                      </div>
                    ))
                  ) : (
                    <div className="list-group-item text-center text-muted py-4">
                      Chưa có phương tiện
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Maintenances */}
            <div className="col-md-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <Wrench size={16} className="me-2" />
                    Bảo trì gần đây
                  </h5>
                </div>
                <div className="list-group list-group-flush">
                  {recentMaintenances.length > 0 ? (
                    recentMaintenances.slice(0, 5).map(m => (
                      <div key={m.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{m.title}</strong>
                          <div className="small text-muted">{formatCurrency(m.cost)}</div>
                        </div>
                        <div className="small text-muted">{formatDate(m.maintenance_date)}</div>
                      </div>
                    ))
                  ) : (
                    <div className="list-group-item text-center text-muted py-4">
                      Chưa có lịch bảo trì
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Logs */}
            <div className="col-md-4">
              <div className="card shadow-sm h-100">
                <div className="card-header bg-white d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">
                    <Activity size={16} className="me-2" />
                    Hoạt động gần đây
                  </h5>
                </div>
                <div className="list-group list-group-flush">
                  {recentLogs.length > 0 ? (
                    recentLogs.slice(0, 5).map(l => (
                      <div key={l.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{l.action}</strong>
                          <div className="small text-muted">{l.description || 'Không có mô tả'}</div>
                        </div>
                        <div className="small text-muted">{formatDate(l.created_at, 'time')}</div>
                      </div>
                    ))
                  ) : (
                    <div className="list-group-item text-center text-muted py-4">
                      Chưa có hoạt động
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* System Health - Only Admin */}
          {isAdmin && (
            <div className="card shadow-sm">
              <div className="card-header bg-white">
                <h5 className="mb-0">
                  <Server size={16} className="me-2" />
                  Sức khỏe hệ thống
                </h5>
              </div>
              <div className="card-body">
                <div className="row text-center">
                  <div className="col">
                    <Database size={24} className="text-success mb-2" />
                    <div className="small text-muted">Database</div>
                    <span className="badge bg-success">● Online</span>
                  </div>
                  <div className="col">
                    <Server size={24} className="text-success mb-2" />
                    <div className="small text-muted">API Server</div>
                    <span className="badge bg-success">● Online</span>
                  </div>
                  <div className="col">
                    <HardDrive size={24} className="text-warning mb-2" />
                    <div className="small text-muted">Storage</div>
                    <span className="badge bg-warning text-dark">● 75% used</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}