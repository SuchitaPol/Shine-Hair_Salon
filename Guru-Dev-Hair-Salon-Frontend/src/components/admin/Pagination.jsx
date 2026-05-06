import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="d-flex justify-content-between align-items-center mt-4 px-4 pb-4">
      <div className="text-muted small">
        Page <span className="fw-bold text-dark">{currentPage}</span> of <span className="fw-bold text-dark">{totalPages}</span>
      </div>
      <div className="d-flex gap-2">
        <button
          className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-3"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft size={16} /> Previous
        </button>
        <button
          className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-3"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
