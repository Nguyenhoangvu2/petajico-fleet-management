const { pool } = require("../../config/db");

// Helper function để format date
const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

const getOverview = async (user = null, query = {}) => {
  try {
    const { range = 'week', chart_type = 'maintenance' } = query;
    
    // ==================== THỐNG KÊ TỔNG QUAN ====================
    const [vehicleStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_vehicles,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_vehicles,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance_vehicles,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive_vehicles
      FROM vehicles
    `);

    const [userStats] = await pool.query(`
      SELECT COUNT(*) as total_users,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_users,
        SUM(CASE WHEN role = 'user' THEN 1 ELSE 0 END) as regular_users
      FROM users
      WHERE status = 'active'
    `);

    const [assignmentStats] = await pool.query(`
      SELECT COUNT(*) as active_assignments
      FROM assignments
      WHERE status = 'active'
    `);

    const [maintenanceStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_maintenances,
        SUM(cost) as total_maintenance_cost
      FROM maintenance
      WHERE status = 'completed'
    `);

    // ==================== DỮ LIỆU GẦN ĐÂY ====================
    const [recentVehicles] = await pool.query(`
      SELECT id, name, plate, status, created_at
      FROM vehicles
      ORDER BY created_at DESC
      LIMIT 5
    `);

    const [recentMaintenances] = await pool.query(`
      SELECT id, title, cost, maintenance_date, status
      FROM maintenance
      ORDER BY maintenance_date DESC
      LIMIT 5
    `);

    const [recentLogs] = await pool.query(`
      SELECT id, action, description, created_at
      FROM activity_logs
      ORDER BY created_at DESC
      LIMIT 5
    `);

    // ==================== BIỂU ĐỒ DỮ LIỆU THẬT ====================
    let chartData = { labels: [], values: [], total: 0 };
    let monthlyStats = [];
    
    const now = new Date();
    let startDate;
    
    // Xác định khoảng thời gian và tạo labels
    if (range === 'week') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        chartData.labels.push(`${date.getDate()}/${date.getMonth() + 1}`);
      }
    } else if (range === 'month') {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
      for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        chartData.labels.push(`${date.getDate()}/${date.getMonth() + 1}`);
      }
    } else if (range === 'year') {
      startDate = new Date(now);
      startDate.setFullYear(now.getFullYear() - 1);
      for (let i = 11; i >= 0; i--) {
        const date = new Date();
        date.setMonth(now.getMonth() - i);
        chartData.labels.push(`Th${date.getMonth() + 1}`);
      }
    }
    
    // Truy vấn dữ liệu thực tế dựa trên chart_type
    if (chart_type === 'maintenance') {
      // SỬA: ORDER BY theo alias date thay vì maintenance_date
      const [rows] = await pool.query(`
        SELECT 
          DATE(maintenance_date) as date,
          COUNT(*) as count,
          SUM(cost) as total_cost
        FROM maintenance
        WHERE maintenance_date >= ?
        GROUP BY DATE(maintenance_date)
        ORDER BY date ASC
      `, [startDate]);
      
      chartData.values = chartData.labels.map(label => {
        const found = rows.find(r => formatDate(r.date) === label);
        return found ? found.count : 0;
      });
      chartData.total = rows.reduce((sum, r) => sum + r.count, 0);
      
      // Thống kê theo tháng
      const [monthly] = await pool.query(`
        SELECT 
          DATE_FORMAT(maintenance_date, '%m/%Y') as month,
          COUNT(*) as count,
          SUM(cost) as total_cost,
          AVG(cost) as avg_cost
        FROM maintenance
        WHERE maintenance_date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
        GROUP BY DATE_FORMAT(maintenance_date, '%m/%Y')
        ORDER BY month DESC
        LIMIT 6
      `);
      monthlyStats = monthly;
      
    } else if (chart_type === 'assignment') {
      const [rows] = await pool.query(`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM assignments
        WHERE created_at >= ?
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `, [startDate]);
      
      chartData.values = chartData.labels.map(label => {
        const found = rows.find(r => formatDate(r.date) === label);
        return found ? found.count : 0;
      });
      chartData.total = rows.reduce((sum, r) => sum + r.count, 0);
      
    } else if (chart_type === 'vehicle') {
      const [rows] = await pool.query(`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM vehicles
        WHERE created_at >= ?
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `, [startDate]);
      
      chartData.values = chartData.labels.map(label => {
        const found = rows.find(r => formatDate(r.date) === label);
        return found ? found.count : 0;
      });
      chartData.total = rows.reduce((sum, r) => sum + r.count, 0);
    }
    
    // Tính xu hướng tăng/giảm
    const calculateTrend = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };
    
    const [previousVehicle] = await pool.query(`
      SELECT COUNT(*) as total
      FROM vehicles
      WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 MONTH)
    `);
    const previousTotalVehicles = previousVehicle[0]?.total || 0;
    
    return {
      summary: {
        total_vehicles: vehicleStats[0]?.total_vehicles || 0,
        active_vehicles: vehicleStats[0]?.active_vehicles || 0,
        maintenance_vehicles: vehicleStats[0]?.maintenance_vehicles || 0,
        inactive_vehicles: vehicleStats[0]?.inactive_vehicles || 0,
        total_users: userStats[0]?.total_users || 0,
        admin_users: userStats[0]?.admin_users || 0,
        regular_users: userStats[0]?.regular_users || 0,
        active_assignments: assignmentStats[0]?.active_assignments || 0,
        total_maintenances: maintenanceStats[0]?.total_maintenances || 0,
        total_maintenance_cost: maintenanceStats[0]?.total_maintenance_cost || 0,
        vehicles_trend: calculateTrend(vehicleStats[0]?.total_vehicles || 0, previousTotalVehicles),
      },
      recent_vehicles: recentVehicles,
      recent_maintenances: recentMaintenances,
      recent_logs: recentLogs,
      chart_data: chartData,
      monthly_stats: monthlyStats,
    };
  } catch (error) {
    console.error("Dashboard getOverview error:", error);
    throw error;
  }
};

module.exports = {
  getOverview,
};