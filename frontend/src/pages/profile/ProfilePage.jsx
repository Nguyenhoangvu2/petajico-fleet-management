import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import { formatDateTime, formatRole } from '../../utils/formatters';
import { User, Mail, Phone, MapPin, Calendar, Shield, Edit, Lock, Save, X } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile, changePassword, loading } = useAuth();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEditChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handlePasswordChange = (field, value) => {
    setPasswordForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const result = await updateProfile(editForm);
    if (result.success) {
      setSuccess('Cập nhật thông tin thành công');
      setTimeout(() => setShowEditModal(false), 1500);
    } else {
      setError(result.error || 'Cập nhật thất bại');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }
    
    if (passwordForm.new_password.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }
    
    const result = await changePassword({
      old_password: passwordForm.old_password,
      new_password: passwordForm.new_password,
      confirm_password: passwordForm.confirm_password,
    });
    
    if (result.success) {
      setSuccess('Đổi mật khẩu thành công');
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
      setTimeout(() => setShowPasswordModal(false), 1500);
    } else {
      setError(result.error || 'Đổi mật khẩu thất bại');
    }
  };

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="d-flex align-items-start py-2 border-bottom">
      <div className="text-secondary me-3" style={{ width: '30px' }}>
        {Icon && <Icon size={16} />}
      </div>
      <div className="flex-grow-1">
        <div className="small text-muted">{label}</div>
        <div className="fw-medium">{value || '-'}</div>
      </div>
    </div>
  );

  return (
    <div className="container-fluid py-4">
      <PageHeader 
        title="Hồ sơ cá nhân" 
        subtitle="Quản lý thông tin tài khoản của bạn"
        action={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-primary" onClick={() => setShowPasswordModal(true)}>
              <Lock size={16} className="me-1" />
              Đổi mật khẩu
            </button>
            <button className="btn btn-primary" onClick={() => setShowEditModal(true)}>
              <Edit size={16} className="me-1" />
              Chỉnh sửa
            </button>
          </div>
        }
      />

      <div className="row g-4">
        {/* Avatar Section */}
        <div className="col-md-4">
          <div className="card shadow-sm border-0 text-center">
            <div className="card-body">
              <div 
                className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: '120px', height: '120px', fontSize: '48px' }}
              >
                {user?.full_name?.[0] || user?.username?.[0] || 'U'}
              </div>
              <h3 className="mb-1">{user?.full_name || user?.username || 'Người dùng'}</h3>
              <span className={`badge ${user?.role === 'admin' ? 'bg-danger' : 'bg-info'} mb-3`}>
                {formatRole(user?.role)}
              </span>
              <div className="text-muted small">
                <User size={14} className="me-1" />
                Thành viên từ {formatDateTime(user?.created_at).split(' ')[0]}
              </div>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="col-md-8">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white border-0 pt-4">
              <h5 className="mb-0">Thông tin tài khoản</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-6">
                  <InfoRow icon={User} label="ID" value={user?.id} />
                  <InfoRow icon={User} label="Tên đăng nhập" value={user?.username} />
                  <InfoRow icon={User} label="Họ và tên" value={user?.full_name} />
                  <InfoRow icon={Mail} label="Email" value={user?.email} />
                </div>
                <div className="col-md-6">
                  <InfoRow icon={Phone} label="Số điện thoại" value={user?.phone} />
                  <InfoRow icon={Shield} label="Vai trò" value={formatRole(user?.role)} />
                  <InfoRow icon={Calendar} label="Ngày tạo" value={formatDateTime(user?.created_at)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Edit Profile Modal */}
      <Modal
        open={showEditModal}
        title="Chỉnh sửa thông tin"
        onClose={() => {
          setShowEditModal(false);
          setError('');
          setSuccess('');
        }}
        size="md"
      >
        <form onSubmit={handleUpdateProfile}>
          <div className="mb-3">
            <label className="form-label">Họ và tên</label>
            <input
              type="text"
              className="form-control"
              value={editForm.full_name}
              onChange={(e) => handleEditChange('full_name', e.target.value)}
              placeholder="Nhập họ và tên"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={editForm.email}
              onChange={(e) => handleEditChange('email', e.target.value)}
              placeholder="example@email.com"
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Số điện thoại</label>
            <input
              type="tel"
              className="form-control"
              value={editForm.phone}
              onChange={(e) => handleEditChange('phone', e.target.value)}
              placeholder="0901234567"
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
              <X size={14} className="me-1" />
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={14} className="me-1" />
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        open={showPasswordModal}
        title="Đổi mật khẩu"
        onClose={() => {
          setShowPasswordModal(false);
          setError('');
          setSuccess('');
          setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
        }}
        size="sm"
      >
        <form onSubmit={handleChangePassword}>
          <div className="mb-3">
            <label className="form-label">Mật khẩu cũ</label>
            <input
              type="password"
              className="form-control"
              value={passwordForm.old_password}
              onChange={(e) => handlePasswordChange('old_password', e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Mật khẩu mới</label>
            <input
              type="password"
              className="form-control"
              value={passwordForm.new_password}
              onChange={(e) => handlePasswordChange('new_password', e.target.value)}
              required
            />
            <small className="text-muted">Mật khẩu phải có ít nhất 6 ký tự</small>
          </div>
          <div className="mb-3">
            <label className="form-label">Xác nhận mật khẩu mới</label>
            <input
              type="password"
              className="form-control"
              value={passwordForm.confirm_password}
              onChange={(e) => handlePasswordChange('confirm_password', e.target.value)}
              required
            />
          </div>
          
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>
              <X size={14} className="me-1" />
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Lock size={14} className="me-1" />
              {loading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}