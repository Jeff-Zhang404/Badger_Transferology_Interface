import { Button } from 'react-bootstrap';

const PAGE_SIZE = 5;

export default function PaginatedResults({ items, label, page, onPageChange, children }) {
    const pageCount = Math.ceil(items.length / PAGE_SIZE);
    const start = (page - 1) * PAGE_SIZE;
    const visible = items.slice(start, start + PAGE_SIZE);

    return (
        <>
            {pageCount > 1 && (
                <p className="small text-secondary mb-2" role="status">
                    Showing {start + 1}–{start + visible.length} of {items.length} {label}
                </p>
            )}

            {visible.map(children)}

            {pageCount > 1 && (
                <nav aria-label={`${label} pagination`} className="result-pages">
                    <Button size="sm" variant="outline-secondary" disabled={page === 1}
                        onClick={() => onPageChange(page - 1)}>
                        Previous
                    </Button>
                    {Array.from({ length: pageCount }, (_, index) => {
                        const number = index + 1;
                        return (
                            <Button key={number} size="sm"
                                variant={page === number ? 'success' : 'outline-success'}
                                aria-label={`Page ${number}`}
                                aria-current={page === number ? 'page' : undefined}
                                onClick={() => onPageChange(number)}>
                                {number}
                            </Button>
                        );
                    })}
                    <Button size="sm" variant="outline-secondary" disabled={page === pageCount}
                        onClick={() => onPageChange(page + 1)}>
                        Next
                    </Button>
                </nav>
            )}
        </>
    );
}
