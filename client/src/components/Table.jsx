import React from 'react';

const Table = ({
  headers = [],
  data = [],
  renderRow,
  className = '',
  emptyMessage = 'No data available'
}) => {
  return (
    <div className={`w-full overflow-x-auto rounded-xl border border-sand-200 bg-white ${className}`}>
      <table className="min-w-full divide-y divide-sand-200">
        <thead className="bg-sand-50/90">
          <tr>
            {headers.map((header, idx) => (
              <th
                key={idx}
                scope="col"
                className="px-5 py-3 text-left text-[11px] font-bold text-sand-500 uppercase tracking-wider whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-sand-100">
          {data.length > 0 ? (
            data.map((item, index) => renderRow(item, index))
          ) : (
            <tr>
              <td
                colSpan={headers.length}
                className="px-6 py-12 text-center text-sm text-sand-400"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
