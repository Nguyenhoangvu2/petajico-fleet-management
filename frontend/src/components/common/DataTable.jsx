import { useState } from 'react';
import { ChevronUp, ChevronDown, Search, Filter } from 'lucide-react';

export default function DataTable({ 
  columns, 
  rows, 
  loading, 
  emptyText = 'Không có dữ liệu',
  onRowClick,
  selectable = false,
  selectedRows = [],
  onSelectRow,
  onSelectAll,
  sortable = false,
  onSort,
  pagination = false,
  page = 1,
  totalPages = 1,
  onPageChange,
  striped = true,
  hover = true,
  bordered = false,
  compact = false
}) {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  const handleSort = (column) => {
    if (!sortable || !column.sortable) return;
    
    const newDirection = sortColumn === column.key && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortColumn(column.key);
    setSortDirection(newDirection);
    
    if (onSort) {
      onSort(column.key, newDirection);
    }
  };

  const handleSelectAll = () => {
    if (onSelectAll) {
      onSelectAll();
    }
  };

  const handleSelectRow = (row) => {
    if (onSelectRow) {
      onSelectRow(row);
    }
  };

  const getSortIcon = (column) => {
    if (sortColumn !== column.key) return null;
    return sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  if (loading) {
    return (
      <div className="card shadow-sm border-0">
        <div className="card-body text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="card shadow-sm border-0">
        <div className="card-body text-center py-5">
          <div className="empty-icon mb-3">
            <Search size={48} className="text-muted opacity-25" />
          </div>
          <p className="text-muted">{emptyText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`data-table-container ${compact ? 'compact' : ''}`}>
      <div className="card shadow-sm border-0">
        <div className="table-responsive">
          <table className={`table ${striped ? 'table-striped' : ''} ${hover ? 'table-hover' : ''} ${bordered ? 'table-bordered' : ''} mb-0`}>
            <thead className="table-light">
              <tr>
                {selectable && (
                  <th className="text-center" style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={selectedRows.length === rows.length && rows.length > 0}
                      onChange={handleSelectAll}
                      disabled={rows.length === 0}
                    />
                  </th>
                )}
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`${sortable && col.sortable ? 'sortable' : ''} ${col.className || ''}`}
                    onClick={() => handleSort(col)}
                    style={{ width: col.width, cursor: sortable && col.sortable ? 'pointer' : 'default' }}
                  >
                    <div className="d-flex align-items-center gap-1">
                      <span>{col.title}</span>
                      {sortable && col.sortable && (
                        <span className="sort-icon text-muted">
                          {getSortIcon(col)}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  onClick={() => onRowClick?.(row)}
                  className={onRowClick ? 'cursor-pointer' : ''}
                >
                  {selectable && (
                    <td className="text-center">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedRows.some(r => r.id === row.id)}
                        onChange={() => handleSelectRow(row)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={col.cellClassName || ''}
                    >
                      {col.render ? col.render(row, idx) : (row[col.key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && totalPages > 1 && (
          <div className="card-footer bg-white d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div className="text-muted small">
              Trang {page} / {totalPages}
            </div>
            <div className="d-flex gap-1">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => onPageChange?.(page - 1)}
                disabled={page <= 1}
              >
                «
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    className={`btn btn-sm ${page === pageNum ? 'btn-primary' : 'btn-outline-secondary'}`}
                    onClick={() => onPageChange?.(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => onPageChange?.(page + 1)}
                disabled={page >= totalPages}
              >
                »
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .data-table-container.compact .table td,
        .data-table-container.compact .table th {
          padding: 0.5rem;
        }
        
        .table th.sortable {
          user-select: none;
          transition: background-color 0.2s;
        }
        
        .table th.sortable:hover {
          background-color: #e9ecef;
        }
        
        .cursor-pointer {
          cursor: pointer;
        }
        
        .empty-icon {
          display: inline-block;
          animation: float 3s ease-in-out infinite;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        .table-hover tbody tr:hover {
          background-color: rgba(59, 130, 246, 0.05);
          transition: background-color 0.2s;
        }
        
        .table-striped tbody tr:nth-of-type(odd) {
          background-color: rgba(0, 0, 0, 0.02);
        }
      `}</style>
    </div>
  );
}