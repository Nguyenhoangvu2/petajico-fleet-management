export function formatDate(value, format = 'date') {
  if (!value) return '-';
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  if (format === 'datetime') return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  if (format === 'time') return `${hours}:${minutes}:${seconds}`;
  return `${day}/${month}/${year}`;
}

export function formatDateTime(value) {
  return formatDate(value, 'datetime');
}

export function formatCurrency(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value, decimals = 0) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatCompactNumber(value) {
  const num = Number(value || 0);
  if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
  return num.toString();
}

export function formatPhone(value) {
  if (!value) return '-';
  const phone = value.toString().replace(/\D/g, '');
  if (phone.length === 10) {
    return phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  if (phone.length === 11) {
    return phone.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3');
  }
  return value;
}

export function truncate(text, length = 50) {
  if (!text) return '-';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

export function formatRole(role) {
  const roleMap = { admin: 'Quản trị viên', user: 'Người dùng' };
  return roleMap[role] || role;
}

export function formatPercent(value, decimals = 1) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('vi-VN', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num / 100);
}

export function formatRelativeTime(date) {
  if (!date) return '-';
  const now = new Date();
  const target = new Date(date);
  const diffMs = now - target;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  
  if (diffSec < 60) return 'vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  if (diffHour < 24) return `${diffHour} giờ trước`;
  if (diffDay === 1) return 'hôm qua';
  if (diffDay < 7) return `${diffDay} ngày trước`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)} tuần trước`;
  if (diffDay < 365) return `${Math.floor(diffDay / 30)} tháng trước`;
  return `${Math.floor(diffDay / 365)} năm trước`;
}

export function normalizeListPayload(payload) {
  const data = payload?.data || payload || {};
  if (Array.isArray(data)) {
    return { items: data, totalItems: data.length, totalPages: 1, currentPage: 1 };
  }
  return {
    items: data.items || [],
    totalItems: data.totalItems || data.total || 0,
    totalPages: data.totalPages || 1,
    currentPage: data.currentPage || data.page || 1,
    limit: data.limit || 10,
  };
}