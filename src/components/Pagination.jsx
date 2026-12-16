export const DEFAULT_PAGE_SIZE = 5;

export default function Pagination({
  totalItems,
  pageSize = DEFAULT_PAGE_SIZE,
  currentPage,
  onPageChange,
  scrollTargetId,
  label = 'पृष्ठ नेविगेशन (Pagination)',
}) {
  if (!totalItems || totalItems <= pageSize) return null;

  const totalPages = Math.ceil(totalItems / pageSize);
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const goTo = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    if (clamped === safePage) return;
    onPageChange(clamped);
    if (scrollTargetId) {
      document.getElementById(scrollTargetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <nav className="pagination-bar" aria-label={label}>
      <span className="pagination-info num">
        पृष्ठ {safePage} / {totalPages} ({start} से {end}, कुल {totalItems})
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-btn"
          disabled={safePage <= 1}
          onClick={() => goTo(safePage - 1)}
        >
          पिछला (Prev)
        </button>
        {Array.from({ length: totalPages }, (_, idx) => {
          const p = idx + 1;
          return (
            <button
              key={p}
              type="button"
              className="pagination-btn num"
              aria-current={p === safePage ? 'page' : undefined}
              aria-label={`पृष्ठ ${p}`}
              onClick={() => goTo(p)}
            >
              {p}
            </button>
          );
        })}
        <button
          type="button"
          className="pagination-btn"
          disabled={safePage >= totalPages}
          onClick={() => goTo(safePage + 1)}
        >
          अगला (Next)
        </button>
      </div>
    </nav>
  );
}
