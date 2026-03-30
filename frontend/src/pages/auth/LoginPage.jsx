import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { authStore } from '../../store/authStore';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const usernameRef = useRef(null);

  const [form, setForm] = useState({
    username: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    usernameRef.current?.focus();

    const savedUsername = localStorage.getItem('remembered_username');
    if (savedUsername) {
      setForm(prev => ({ ...prev, username: savedUsername }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const isValid = form.username.trim() && form.password.trim();

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!isValid) {
      setError('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        username: form.username.trim(),
        password: form.password.trim()
      };

      const res = await authApi.login(payload);
      const { user, token, refreshToken } = res.data;

      authStore.setAuth({ user, token, refreshToken });

      if (rememberMe) {
        localStorage.setItem('remembered_username', payload.username);
      } else {
        localStorage.removeItem('remembered_username');
      }

      navigate(from, { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Đăng nhập thất bại'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">

      <div className="row w-100 shadow-lg rounded overflow-hidden" style={{ maxWidth: 900 }}>

        {/* LEFT */}
        <div
          className="col-md-6 d-none d-md-flex flex-column justify-content-center text-white p-5"
          style={{ background: 'linear-gradient(135deg,#667eea,#764ba2)' }}
        >
          <div className="d-flex align-items-center mb-3 gap-2">
            <img
              src="/logo.jpg"
              alt="logo"
              style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 8 }}
              onError={(e) => (e.target.style.display = 'none')}
            />
            <h3 className="fw-bold m-0">Petajico</h3>
          </div>

          <h4 className="mb-3">Quản lý phương tiện</h4>
          <p className="opacity-75">
            Giải pháp quản lý đội xe hiệu quả và thông minh.
          </p>
        </div>

        {/* RIGHT */}
        <div className="col-md-6 bg-white p-5">

          <h3 className="text-center mb-4 fw-bold">Đăng nhập</h3>

          <form onSubmit={onSubmit}>

            {/* USERNAME */}
            <div className="mb-3">
              <label className="form-label">Tên đăng nhập</label>
              <input
                ref={usernameRef}
                type="text"
                className="form-control"
                name="username"
                value={form.username}
                onChange={handleChange}
              />
            </div>

            {/* PASSWORD */}
            <div className="mb-3">
              <label className="form-label">Mật khẩu</label>

              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword(prev => !prev)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* REMEMBER */}
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(prev => !prev)}
                id="remember"
              />
              <label className="form-check-label" htmlFor="remember">
                Ghi nhớ tài khoản
              </label>
            </div>

            {/* ERROR */}
            {error && (
              <div className="alert alert-danger py-2 small">
                {error}
              </div>
            )}

            {/* BUTTON */}
            <button
              type="submit"
              className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
              disabled={loading || !isValid}
            >
              {loading && (
                <span className="spinner-border spinner-border-sm"></span>
              )}
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}