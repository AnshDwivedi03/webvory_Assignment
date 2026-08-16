import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

const Table = ({ 
  columns, 
  data, 
  onSort, 
  sortBy, 
  sortOrder, 
  isLoading = false,
  emptyMessage = 'No data available',
  onRowClick
}) => {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-text-muted uppercase bg-surface-hover border-b border-border">
          <tr>
            {columns.map((column) => (
              <th 
                key={column.key} 
                className={`px-6 py-4 font-semibold ${column.sortable ? 'cursor-pointer select-none hover:text-text-main transition-colors' : ''} ${column.className || ''}`}
                onClick={() => column.sortable && onSort && onSort(column.key)}
              >
                <div className="flex items-center gap-1">
                  {column.label}
                  {column.sortable && (
                    <span className="inline-flex">
                      {sortBy === column.key ? (
                        sortOrder === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-30" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`skeleton-${i}`} className="border-b border-border last:border-0">
                {columns.map((col, j) => (
                  <td key={`skeleton-td-${j}`} className="px-6 py-4">
                    <div className="h-4 bg-border/50 rounded animate-pulse w-3/4"></div>
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-12 text-center text-text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr 
                key={row.id || i} 
                className={`border-b border-border last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-surface-hover transition-colors' : ''}`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map((column) => (
                  <td key={`${row.id || i}-${column.key}`} className={`px-6 py-4 whitespace-nowrap ${column.cellClassName || ''}`}>
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
