import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { Container, Navbar, Nav, Dropdown, Button, Offcanvas, Badge } from 'react-bootstrap';
import useAuth from '../hooks/useAuth';
import { ROLES } from '../constants/roles';
import 'bootstrap/dist/css/bootstrap.min.css';
import {
  LayoutDashboard,
  Car,
  Wrench,
  Cog,
  ClipboardList,
  Users,
  FileText,
  User,
  LogOut,
  Bell,
  Settings,
  Menu,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle
} from "lucide-react";

const menus = [
  { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard, adminOnly: false },
  { to: '/vehicles', label: 'Phương tiện', icon: Car, adminOnly: false },
  { to: '/maintenance', label: 'Bảo trì', icon: Wrench, adminOnly: false },
  { to: '/parts', label: 'Phụ tùng', icon: Cog, adminOnly: false },
  { to: '/assignments', label: 'Phân công', icon: ClipboardList, adminOnly: false },
  { to: '/users', label: 'Người dùng', icon: Users, adminOnly: true },
  { to: '/logs', label: 'Nhật ký', icon: FileText, adminOnly: true },
  { to: '/profile', label: 'Hồ sơ', icon: User, adminOnly: false },
];

const pageTitles = {
  '/dashboard': 'Tổng quan',
  '/vehicles': 'Quản lý phương tiện',
  '/maintenance': 'Quản lý bảo trì',
  '/parts': 'Quản lý phụ tùng',
  '/assignments': 'Quản lý phân công',
  '/users': 'Quản lý người dùng',
  '/logs': 'Nhật ký hoạt động',
  '/profile': 'Hồ sơ cá nhân',
};

// Mock notifications
const mockNotifications = [
  { id: 1, title: 'Phương tiện mới', message: 'Xe Toyota Camry vừa được thêm vào hệ thống', time: '5 phút trước', read: false, type: 'success' },
  { id: 2, title: 'Bảo trì sắp đến hạn', message: 'Xe Ford Ranger cần bảo trì trong 3 ngày tới', time: '1 giờ trước', read: false, type: 'warning' },
  { id: 3, title: 'Phân công mới', message: 'Admin đã phân công xe cho Nguyễn Văn A', time: '2 giờ trước', read: true, type: 'info' },
  { id: 4, title: 'Hết hạn bảo hiểm', message: 'Bảo hiểm xe Hyundai Grand i10 sắp hết hạn', time: '1 ngày trước', read: true, type: 'danger' },
];

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);

  const filteredMenus = menus.filter(menu => !(menu.adminOnly && !auth.isAdmin));
  const pageTitle = pageTitles[location.pathname] || 'Petajico';
  const sidebarWidth = collapsed ? '80px' : '280px';

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = useCallback(async () => {
    await auth.logout();
    navigate('/login', { replace: true });
  }, [auth, navigate]);

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  useEffect(() => {
    const savedCollapsed = localStorage.getItem('sidebar_collapsed');
    if (savedCollapsed !== null) setCollapsed(savedCollapsed === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('sidebar_collapsed', collapsed);
  }, [collapsed]);

  const getAvatar = () => {
    if (auth.user?.full_name) return auth.user.full_name.charAt(0).toUpperCase();
    return auth.user?.username?.charAt(0).toUpperCase() || 'U';
  };

  const displayName = auth.user?.full_name || auth.user?.username || 'Người dùng';
  const roleDisplay = auth.user?.role === ROLES.ADMIN ? 'Quản trị viên' : 'Người dùng';

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle size={14} className="text-success" />;
      case 'warning': return <AlertCircle size={14} className="text-warning" />;
      case 'danger': return <AlertCircle size={14} className="text-danger" />;
      default: return <Bell size={14} className="text-info" />;
    }
  };

  return (
    <div className="d-flex vh-100">
      {/* Sidebar Desktop */}
      <div 
        className="bg-dark text-white d-flex flex-column position-fixed h-100 shadow-lg"
        style={{ width: sidebarWidth, transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 1000 }}
      >
        {/* Logo */}
        <div className="d-flex align-items-center justify-content-between p-3 border-bottom border-secondary">
          <div className="d-flex align-items-center gap-2">
            <img 
              src="/logo.jpg" 
              alt="Petajico Logo" 
              style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '8px' }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <span className="fw-bold fs-5" style={{ display: collapsed ? 'none' : 'block' }}>Petajico</span>
          </div>
          <Button 
            variant="outline-light" 
            size="sm" 
            onClick={() => setCollapsed(!collapsed)}
            className="border-0 d-flex align-items-center justify-content-center"
            style={{ minWidth: '28px', padding: '4px' }}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </Button>
        </div>

        {/* Navigation */}
        <Nav className="flex-column mt-3 px-2">
          {filteredMenus.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => 
                  `nav-link text-white d-flex align-items-center gap-2 py-2 px-3 rounded mb-1 ${isActive ? 'bg-primary' : 'text-white-50'}`
                }
                title={collapsed ? item.label : ''}
                style={{ transition: 'all 0.2s' }}
              >
                <Icon size={20} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </Nav>

        {/* User Info & Logout */}
        {!collapsed && (
          <div className="mt-auto p-3 border-top border-secondary">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div 
                className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                style={{ width: '40px', height: '40px' }}
              >
                {getAvatar()}
              </div>
              <div className="flex-grow-1">
                <div className="fw-bold small">{displayName}</div>
                <div className="small text-white-50">{roleDisplay}</div>
              </div>
            </div>
            <Button 
              variant="outline-danger" 
              size="sm" 
              onClick={handleLogout} 
              className="w-100 d-flex align-items-center justify-content-center gap-2"
            >
              <LogOut size={16} />
              <span>Đăng xuất</span>
            </Button>
          </div>
        )}

        {/* Collapsed User Avatar */}
        {collapsed && (
          <div className="mt-auto p-2 border-top border-secondary text-center">
            <div 
              className="bg-primary rounded-circle d-flex align-items-center justify-content-center mx-auto"
              style={{ width: '40px', height: '40px' }}
              title={displayName}
            >
              {getAvatar()}
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div 
        className="flex-grow-1 d-flex flex-column bg-light"
        style={{ marginLeft: sidebarWidth, transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
      >
        {/* Header */}
        <Navbar bg="white" className="shadow-sm px-4 py-2 sticky-top" expand="lg">
          <div className="d-flex align-items-center gap-3 w-100">
            {/* Mobile Menu Button */}
            <Button 
              variant="outline-secondary" 
              className="d-lg-none d-flex align-items-center justify-content-center"
              onClick={() => setShowMobileMenu(true)}
            >
              <Menu size={20} />
            </Button>
            <div className="d-flex align-items-center gap-2 flex-grow-1">
              <img 
                src="/logo.jpg" 
                alt="Petajico Logo" 
                style={{ width: '28px', height: '28px', objectFit: 'contain', borderRadius: '6px' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
              <h4 className="m-0 d-none d-sm-block">{pageTitle}</h4>
              <h5 className="m-0 d-block d-sm-none">{pageTitle}</h5>
            </div>
            
            {/* Right Actions */}
            <div className="d-flex align-items-center gap-2">
              {/* Notifications Dropdown */}
              <Dropdown align="end" show={showNotifications} onToggle={setShowNotifications}>
                <Dropdown.Toggle 
                  variant="outline-secondary" 
                  size="sm" 
                  className="border-0 bg-transparent position-relative"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <Badge 
                      pill 
                      bg="danger" 
                      className="position-absolute top-0 start-100 translate-middle"
                      style={{ fontSize: '10px' }}
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </Dropdown.Toggle>
                <Dropdown.Menu className="p-0" style={{ width: '320px' }}>
                  <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
                    <strong className="text-dark">Thông báo</strong>
                    {unreadCount > 0 && (
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="p-0 text-decoration-none"
                        onClick={markAllAsRead}
                      >
                        Đánh dấu đã đọc
                      </Button>
                    )}
                  </div>
                  <div className="notifications-list" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div className="text-center py-4 text-muted">
                        <Bell size={32} className="mb-2 opacity-25" />
                        <p className="mb-0 small">Không có thông báo</p>
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <Dropdown.Item 
                          key={notif.id}
                          onClick={() => markAsRead(notif.id)}
                          className={`p-3 border-bottom ${!notif.read ? 'bg-light' : ''}`}
                        >
                          <div className="d-flex gap-2">
                            <div className="flex-shrink-0">
                              {getNotificationIcon(notif.type)}
                            </div>
                            <div className="flex-grow-1">
                              <div className="fw-semibold small">{notif.title}</div>
                              <div className="text-muted small">{notif.message}</div>
                              <div className="text-muted small mt-1">{notif.time}</div>
                            </div>
                          </div>
                        </Dropdown.Item>
                      ))
                    )}
                  </div>
                  <div className="p-2 border-top text-center">
                    <Button variant="link" size="sm" className="text-decoration-none">
                      Xem tất cả
                    </Button>
                  </div>
                </Dropdown.Menu>
              </Dropdown>

              {/* User Dropdown */}
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-secondary" size="sm" className="border-0 bg-transparent d-flex align-items-center gap-1">
                  <div 
                    className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white"
                    style={{ width: '32px', height: '32px', fontSize: '14px' }}
                  >
                    {getAvatar()}
                  </div>
                  <span className="d-none d-sm-inline">{displayName.split(' ')[0]}</span>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => navigate('/profile')}>
                    <User size={14} className="me-2" />
                    Hồ sơ cá nhân
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => navigate('/profile')}>
                    <Settings size={14} className="me-2" />
                    Cài đặt
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout} className="text-danger">
                    <LogOut size={14} className="me-2" />
                    Đăng xuất
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </div>
        </Navbar>

        {/* Content */}
        <Container fluid className="flex-grow-1 p-4">
          <Outlet />
        </Container>
      </div>

      {/* Offcanvas Mobile Menu */}
      <Offcanvas show={showMobileMenu} onHide={() => setShowMobileMenu(false)} placement="start">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title className="d-flex align-items-center gap-2">
            <img src="/logo.jpg" alt="Petajico Logo" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
            <span>Petajico</span>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="bg-dark text-white">
          <div className="d-flex flex-column gap-3">
            {/* User Info */}
            <div className="d-flex align-items-center gap-3 p-3 bg-secondary bg-opacity-25 rounded">
              <div 
                className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                style={{ width: '50px', height: '50px', fontSize: '20px' }}
              >
                {getAvatar()}
              </div>
              <div>
                <div className="fw-bold">{displayName}</div>
                <div className="small text-white-50">{roleDisplay}</div>
              </div>
            </div>

            {/* Navigation */}
            <Nav className="flex-column">
              {filteredMenus.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => 
                      `nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded mb-1 ${isActive ? 'bg-primary' : 'text-white-50'}`
                    }
                    onClick={() => setShowMobileMenu(false)}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </Nav>

            {/* Logout */}
            <Button 
              variant="outline-danger" 
              onClick={handleLogout} 
              className="mt-3 d-flex align-items-center justify-content-center gap-2"
            >
              <LogOut size={18} />
              <span>Đăng xuất</span>
            </Button>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}