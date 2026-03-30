/**
 * Pagination utilities
 */

/**
 * Get pagination parameters from query
 * @param {Object} query - Request query object
 * @param {number} defaultLimit - Default limit (default: 10)
 * @param {number} maxLimit - Maximum limit (default: 100)
 * @returns {Object} { page, limit, offset }
 */
const getPagination = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  const page = Math.max(Number(query.page) || 1, 1);
  let limit = Math.max(Number(query.limit) || defaultLimit, 1);
  
  // Apply max limit
  if (limit > maxLimit) {
    limit = maxLimit;
  }
  
  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
  };
};

/**
 * Format paging data for response
 * @param {Array} items - List of items
 * @param {number} totalItems - Total number of items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {Object} Formatted paging data
 */
const getPagingData = (items, totalItems, page, limit) => {
  const totalPages = Math.ceil(totalItems / limit);

  return {
    items,
    meta: {
      totalItems,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

// ==================== BỔ SUNG ====================

/**
 * Generate pagination links
 * @param {string} baseUrl - Base URL
 * @param {number} page - Current page
 * @param {number} totalPages - Total pages
 * @param {Object} query - Additional query parameters
 * @returns {Object} Pagination links
 */
const getPaginationLinks = (baseUrl, page, totalPages, query = {}) => {
  const buildUrl = (pageNum) => {
    const params = new URLSearchParams({ ...query, page: pageNum });
    return `${baseUrl}?${params.toString()}`;
  };

  return {
    first: page > 1 ? buildUrl(1) : null,
    prev: page > 1 ? buildUrl(page - 1) : null,
    next: page < totalPages ? buildUrl(page + 1) : null,
    last: page < totalPages ? buildUrl(totalPages) : null,
  };
};

/**
 * Validate and normalize pagination parameters
 * @param {Object} query - Request query object
 * @param {number} defaultLimit - Default limit
 * @param {number} maxLimit - Maximum limit
 * @returns {Object} Validated pagination params
 */
const validatePagination = (query = {}, defaultLimit = 10, maxLimit = 100) => {
  let page = Number(query.page);
  let limit = Number(query.limit);

  // Validate page
  if (isNaN(page) || page < 1) {
    page = 1;
  }

  // Validate limit
  if (isNaN(limit) || limit < 1) {
    limit = defaultLimit;
  }
  
  if (limit > maxLimit) {
    limit = maxLimit;
  }

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
};

/**
 * Get range of pages to display (for pagination UI)
 * @param {number} currentPage - Current page
 * @param {number} totalPages - Total pages
 * @param {number} maxVisible - Maximum visible pages (default: 5)
 * @returns {Array} Array of page numbers to display
 */
const getPageRange = (currentPage, totalPages, maxVisible = 5) => {
  const pages = [];
  
  if (totalPages <= maxVisible) {
    // Show all pages
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Show pages with ellipsis
    const leftBound = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const rightBound = Math.min(totalPages, leftBound + maxVisible - 1);
    
    for (let i = leftBound; i <= rightBound; i++) {
      pages.push(i);
    }
    
    // Add ellipsis if needed
    if (leftBound > 1) {
      pages.unshift("...");
      pages.unshift(1);
    }
    if (rightBound < totalPages) {
      pages.push("...");
      pages.push(totalPages);
    }
  }
  
  return pages;
};

/**
 * Build where clause for pagination with search and filters
 * @param {Object} options - Options object
 * @returns {Object} { whereClause, values }
 */
const buildPaginationQuery = (options = {}) => {
  const {
    searchFields = [],
    searchKeyword = "",
    filters = {},
    sortBy = "created_at",
    sortOrder = "DESC",
  } = options;

  let whereClause = "";
  const values = [];

  // Build search condition
  if (searchKeyword && searchFields.length > 0) {
    const searchConditions = searchFields.map(() => "?? LIKE ?").join(" OR ");
    whereClause += `(${searchConditions})`;
    searchFields.forEach((field) => {
      values.push(field, `%${searchKeyword}%`);
    });
  }

  // Build filter conditions
  const filterEntries = Object.entries(filters).filter(([, value]) => value !== undefined && value !== "");
  if (filterEntries.length > 0) {
    if (whereClause) whereClause += " AND ";
    const filterConditions = filterEntries.map(() => "?? = ?").join(" AND ");
    whereClause += `(${filterConditions})`;
    filterEntries.forEach(([key, value]) => {
      values.push(key, value);
    });
  }

  // Add WHERE keyword if needed
  if (whereClause) {
    whereClause = `WHERE ${whereClause}`;
  }

  // Build order by clause
  const orderBy = `ORDER BY ?? ${sortOrder}`;
  values.push(sortBy);

  return {
    whereClause,
    orderBy,
    values,
  };
};

/**
 * Get pagination info for response
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} totalItems - Total items
 * @returns {Object} Pagination info
 */
const getPaginationInfo = (page, limit, totalItems) => {
  const totalPages = Math.ceil(totalItems / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    currentPage: page,
    limit,
    totalItems,
    totalPages,
    hasNextPage,
    hasPrevPage,
    nextPage: hasNextPage ? page + 1 : null,
    prevPage: hasPrevPage ? page - 1 : null,
  };
};

/**
 * Format paginated response
 * @param {Array} items - List of items
 * @param {number} totalItems - Total items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {string} baseUrl - Base URL for links (optional)
 * @param {Object} query - Additional query params (optional)
 * @returns {Object} Formatted paginated response
 */
const formatPaginatedResponse = (items, totalItems, page, limit, baseUrl = null, query = {}) => {
  const pagination = getPaginationInfo(page, limit, totalItems);
  
  const response = {
    items,
    pagination,
  };

  // Add links if baseUrl provided
  if (baseUrl) {
    response.links = getPaginationLinks(baseUrl, page, pagination.totalPages, query);
  }

  return response;
};

module.exports = {
  // Original functions
  getPagination,
  getPagingData,
  
  // New functions
  getPaginationLinks,
  validatePagination,
  getPageRange,
  buildPaginationQuery,
  getPaginationInfo,
  formatPaginatedResponse,
};