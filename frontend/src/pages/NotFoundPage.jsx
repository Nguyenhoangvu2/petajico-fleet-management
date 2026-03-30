import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const goBack = () => {
    navigate(-1);
  };

  const getDashboardLink = () => {
    return isAuthenticated ? '/dashboard' : '/login';
  };

  return (
    <div className="not-found-page">
      <div className="not-found-container">
        <div className="not-found-card card">
          {/* Animated 404 */}
          <div className="not-found-animation">
            <div className="error-code">
              <span className="digit">4</span>
              <span className="digit">0</span>
              <span className="digit">4</span>
            </div>
            <div className="error-icon">🔍</div>
          </div>

          {/* Message */}
          <div className="error-message">
            <h1>Không tìm thấy trang</h1>
            <p>
              Rất tiếc, trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
            </p>
          </div>

          {/* Actions */}
          <div className="error-actions">
            <button className="btn btn-secondary" onClick={goBack}>
              ← Quay lại
            </button>
            <Link to={getDashboardLink()} className="btn btn-primary">
              {isAuthenticated ? '📊 Về trang chủ' : '🔑 Về trang đăng nhập'}
            </Link>
          </div>

          {/* Helpful Links */}
          <div className="helpful-links">
            <p>Bạn có thể thử:</p>
            <ul>
              <li><Link to="/vehicles">🚗 Quản lý phương tiện</Link></li>
              <li><Link to="/maintenance">🔧 Quản lý bảo trì</Link></li>
              <li><Link to="/parts">⚙️ Quản lý phụ tùng</Link></li>
              <li><Link to="/assignments">📋 Quản lý phân công</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}