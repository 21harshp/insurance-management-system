import { useLayoutEffect, useRef, useState } from 'react';

const TableRegion = ({ label, className = '', children }) => {
    const ref = useRef(null);
    const [scrollable, setScrollable] = useState(false);

    useLayoutEffect(() => {
        const region = ref.current;
        const measure = () => setScrollable(region.scrollWidth > region.clientWidth + 1);
        const observer = new ResizeObserver(measure);
        observer.observe(region);
        if (region.firstElementChild) observer.observe(region.firstElementChild);
        measure();
        return () => observer.disconnect();
    }, []);

    return (
        <div className="table-region-shell">
            {scrollable && <p className="table-scroll-hint">Scroll horizontally to see all columns.</p>}
            <div
                ref={ref}
                className={`table-region ${className}`}
                role="region"
                aria-label={label}
                tabIndex={scrollable ? 0 : undefined}
            >
                {children}
            </div>
        </div>
    );
};

export default TableRegion;
