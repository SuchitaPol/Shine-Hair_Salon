import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;

  return (
    <div className="d-flex justify-content-between align-items-center mt-4 px-4 pb-4">
      <div className="text-muted small">
        {t('common.pagination.page')} <span className="fw-bold text-dark">{currentPage}</span> {t('common.pagination.of')} <span className="fw-bold text-dark">{totalPages}</span>
      </div>
      <div className="d-flex gap-2">
        <button
          className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-3"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft size={16} /> {t('common.pagination.previous')}
        </button>
        <button
          className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-3"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          {t('common.pagination.next')} <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
