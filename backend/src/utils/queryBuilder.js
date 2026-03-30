/**
 * Build WHERE clause from filters object
 * @param {Object} filters - Filters object with key-value pairs
 * @returns {Object} { where, values }
 */
const buildWhereClause = (filters = {}) => {
  const conditions = [];
  const values = [];

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      conditions.push(`${key} = ?`);
      values.push(value);
    }
  });

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  return {
    where,
    values,
  };
};

/**
 * Build search clause with LIKE operator
 * @param {Array} columns - Array of column names to search
 * @param {string} keyword - Search keyword
 * @returns {Object} { clause, values }
 */
const buildSearchClause = (columns = [], keyword = "") => {
  if (!keyword || !columns.length) {
    return {
      clause: "",
      values: [],
    };
  }

  // Loại bỏ alias khỏi tên cột khi tạo LIKE
  const cleanColumns = columns.map(col => {
    // Nếu có alias (ví dụ: 'u.username'), giữ nguyên vì đã có trong JOIN
    return col;
  });

  const conditions = cleanColumns.map((column) => `${column} LIKE ?`);
  const values = cleanColumns.map(() => `%${keyword}%`);

  return {
    clause: `(${conditions.join(" OR ")})`,
    values,
  };
};

// ==================== BỔ SUNG ====================

/**
 * Build WHERE clause with operators (>, <, >=, <=, !=, IN, BETWEEN)
 * @param {Object} filters - Filters with operators
 * @returns {Object} { where, values }
 */
const buildAdvancedWhereClause = (filters = {}) => {
  const conditions = [];
  const values = [];

  Object.entries(filters).forEach(([key, filter]) => {
    if (filter === undefined || filter === null) return;

    // Handle different filter formats
    if (typeof filter === "object" && filter !== null) {
      // Format: { field: { operator: value } }
      Object.entries(filter).forEach(([operator, value]) => {
        if (value === undefined || value === null || value === "") return;

        switch (operator) {
          case "eq":
            conditions.push(`${key} = ?`);
            values.push(value);
            break;
          case "ne":
          case "neq":
            conditions.push(`${key} != ?`);
            values.push(value);
            break;
          case "gt":
            conditions.push(`${key} > ?`);
            values.push(value);
            break;
          case "gte":
            conditions.push(`${key} >= ?`);
            values.push(value);
            break;
          case "lt":
            conditions.push(`${key} < ?`);
            values.push(value);
            break;
          case "lte":
            conditions.push(`${key} <= ?`);
            values.push(value);
            break;
          case "like":
            conditions.push(`${key} LIKE ?`);
            values.push(`%${value}%`);
            break;
          case "starts":
            conditions.push(`${key} LIKE ?`);
            values.push(`${value}%`);
            break;
          case "ends":
            conditions.push(`${key} LIKE ?`);
            values.push(`%${value}`);
            break;
          case "in":
            if (Array.isArray(value) && value.length) {
              const placeholders = value.map(() => "?").join(",");
              conditions.push(`${key} IN (${placeholders})`);
              values.push(...value);
            }
            break;
          case "between":
            if (Array.isArray(value) && value.length === 2) {
              conditions.push(`${key} BETWEEN ? AND ?`);
              values.push(value[0], value[1]);
            }
            break;
          default:
            // Default to equality
            conditions.push(`${key} = ?`);
            values.push(value);
        }
      });
    } else {
      // Simple equality filter
      conditions.push(`${key} = ?`);
      values.push(filter);
    }
  });

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  return {
    where,
    values,
  };
};

/**
 * Build ORDER BY clause
 * @param {Object} sort - Sort object { field, order }
 * @param {string} defaultField - Default sort field
 * @param {string} defaultOrder - Default sort order (ASC/DESC)
 * @returns {string} ORDER BY clause
 */
const buildOrderClause = (sort = {}, defaultField = "created_at", defaultOrder = "DESC") => {
  const field = sort.field || defaultField;
  const order = sort.order?.toUpperCase() === "ASC" ? "ASC" : "DESC";
  
  // Validate field to prevent SQL injection (whitelist common fields)
  const allowedFields = ["id", "created_at", "updated_at", "name", "status", "date"];
  const safeField = allowedFields.includes(field) ? field : defaultField;
  
  return `ORDER BY ${safeField} ${order}`;
};

/**
 * Build GROUP BY clause
 * @param {string} field - Field to group by
 * @returns {string} GROUP BY clause
 */
const buildGroupClause = (field = null) => {
  if (!field) return "";
  return `GROUP BY ${field}`;
};

/**
 * Build LIMIT and OFFSET clause
 * @param {number} limit - Limit
 * @param {number} offset - Offset
 * @returns {string} LIMIT OFFSET clause
 */
const buildLimitClause = (limit = null, offset = null) => {
  if (limit === null) return "";
  if (offset === null) return `LIMIT ${limit}`;
  return `LIMIT ${limit} OFFSET ${offset}`;
};

/**
 * Build complete query with all clauses
 * @param {Object} options - Query options
 * @returns {Object} { sql, values }
 */
const buildQuery = (options = {}) => {
  const {
    table,
    select = "*",
    filters = {},
    search = {},
    sort = {},
    groupBy = null,
    limit = null,
    offset = null,
  } = options;

  let sql = `SELECT ${select} FROM ${table}`;
  let values = [];

  // Build WHERE clause
  let whereClause = "";
  let whereValues = [];

  // Handle advanced filters
  if (Object.keys(filters).length > 0) {
    const { where, values: filterValues } = buildAdvancedWhereClause(filters);
    whereClause = where;
    whereValues = filterValues;
  }

  // Handle search
  if (search.columns && search.keyword) {
    const { clause, values: searchValues } = buildSearchClause(
      search.columns,
      search.keyword
    );
    if (clause) {
      if (whereClause) {
        whereClause += ` AND ${clause}`;
      } else {
        whereClause = `WHERE ${clause}`;
      }
      whereValues.push(...searchValues);
    }
  }

  if (whereClause) {
    sql += ` ${whereClause}`;
    values.push(...whereValues);
  }

  // Build GROUP BY
  if (groupBy) {
    sql += ` ${buildGroupClause(groupBy)}`;
  }

  // Build ORDER BY
  sql += ` ${buildOrderClause(sort)}`;

  // Build LIMIT OFFSET
  const limitClause = buildLimitClause(limit, offset);
  if (limitClause) {
    sql += ` ${limitClause}`;
  }

  return { sql, values };
};

/**
 * Build date range filter
 * @param {string} field - Date field name
 * @param {Object} range - Date range { start, end }
 * @returns {Object} { clause, values }
 */
const buildDateRangeClause = (field, range = {}) => {
  const conditions = [];
  const values = [];

  if (range.start) {
    conditions.push(`${field} >= ?`);
    values.push(range.start);
  }

  if (range.end) {
    conditions.push(`${field} <= ?`);
    values.push(range.end);
  }

  const clause = conditions.length ? conditions.join(" AND ") : "";

  return {
    clause: clause ? `(${clause})` : "",
    values,
  };
};

/**
 * Build IN clause for array values
 * @param {string} field - Field name
 * @param {Array} values - Array of values
 * @returns {Object} { clause, values }
 */
const buildInClause = (field, values = []) => {
  if (!values.length) {
    return { clause: "", values: [] };
  }

  const placeholders = values.map(() => "?").join(",");
  return {
    clause: `${field} IN (${placeholders})`,
    values,
  };
};

module.exports = {
  // Original functions
  buildWhereClause,
  buildSearchClause,
  
  // New functions
  buildAdvancedWhereClause,
  buildOrderClause,
  buildGroupClause,
  buildLimitClause,
  buildQuery,
  buildDateRangeClause,
  buildInClause,
};