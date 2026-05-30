import { useMemo, useState } from 'react';
import './PortfolioPieChart.css';

const polarToCartesian = (cx, cy, radius, angleDeg) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
        x: cx + radius * Math.cos(rad),
        y: cy + radius * Math.sin(rad),
    };
};

const describeDonutSegment = (cx, cy, outerR, innerR, startAngle, endAngle) => {
    if (endAngle - startAngle >= 359.99) {
        endAngle = startAngle + 359.99;
    }

    const outerStart = polarToCartesian(cx, cy, outerR, endAngle);
    const outerEnd = polarToCartesian(cx, cy, outerR, startAngle);
    const innerStart = polarToCartesian(cx, cy, innerR, endAngle);
    const innerEnd = polarToCartesian(cx, cy, innerR, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;

    return [
        `M ${outerStart.x} ${outerStart.y}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 0 ${outerEnd.x} ${outerEnd.y}`,
        `L ${innerEnd.x} ${innerEnd.y}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 1 ${innerStart.x} ${innerStart.y}`,
        'Z',
    ].join(' ');
};

const PortfolioPieChart = ({
    segments,
    total,
    loading = false,
    onSegmentClick,
}) => {
    const [activeId, setActiveId] = useState(null);

    const chartSegments = useMemo(() => {
        const valid = segments.filter((s) => s.value > 0);
        const sum = valid.reduce((acc, s) => acc + s.value, 0) || total || 0;

        if (sum === 0) return [];

        let cursor = 0;
        return valid.map((segment) => {
            const sweep = (segment.value / sum) * 360;
            const startAngle = cursor;
            const endAngle = cursor + sweep;
            cursor = endAngle;
            return {
                ...segment,
                startAngle,
                endAngle,
                percent: Math.round((segment.value / sum) * 100),
            };
        });
    }, [segments, total]);

    const highlighted = chartSegments.find((s) => s.id === activeId) || null;
    const cx = 100;
    const cy = 100;
    const outerR = 82;
    const innerR = 54;

    const handleSegmentEnter = (id) => setActiveId(id);
    const handleSegmentLeave = () => setActiveId(null);

    const handleSegmentClick = (segment) => {
        onSegmentClick?.(segment.id);
    };

    if (loading) {
        return (
            <div className="portfolio-chart portfolio-chart--loading" aria-hidden="true">
                <div className="portfolio-chart-skeleton-ring" />
            </div>
        );
    }

    return (
        <div className="portfolio-chart">
            <div className="portfolio-chart-visual">
                <svg
                    viewBox="0 0 200 200"
                    className="portfolio-chart-svg"
                    role="img"
                    aria-label={`Portfolio distribution: ${total} total policies`}
                >
                    {chartSegments.length === 0 ? (
                        <circle
                            cx={cx}
                            cy={cy}
                            r={outerR}
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth={outerR - innerR}
                        />
                    ) : (
                        chartSegments.map((segment) => (
                            <path
                                key={segment.id}
                                d={describeDonutSegment(
                                    cx,
                                    cy,
                                    outerR,
                                    innerR,
                                    segment.startAngle,
                                    segment.endAngle
                                )}
                                fill={segment.color}
                                className={`portfolio-chart-segment${activeId === segment.id ? ' is-active' : ''}${activeId && activeId !== segment.id ? ' is-dimmed' : ''}`}
                                onMouseEnter={() => handleSegmentEnter(segment.id)}
                                onMouseLeave={handleSegmentLeave}
                                onFocus={() => handleSegmentEnter(segment.id)}
                                onBlur={handleSegmentLeave}
                                onClick={() => handleSegmentClick(segment)}
                                tabIndex={0}
                                role="button"
                                aria-label={`${segment.label}: ${segment.value} policies (${segment.percent}%)`}
                            />
                        ))
                    )}
                </svg>
                <div className="portfolio-chart-center">
                    <span className="portfolio-chart-center-value">
                        {highlighted ? highlighted.value : total}
                    </span>
                    <span className="portfolio-chart-center-label">
                        {highlighted ? highlighted.label : 'Total'}
                    </span>
                    {highlighted && (
                        <span className="portfolio-chart-center-pct">{highlighted.percent}%</span>
                    )}
                </div>
            </div>

            <ul className="portfolio-chart-legend">
                {segments.map((segment) => {
                    const pct = total > 0 ? Math.round((segment.value / total) * 100) : 0;
                    return (
                        <li key={segment.id}>
                            <button
                                type="button"
                                className={`portfolio-legend-item${activeId === segment.id ? ' is-active' : ''}`}
                                onMouseEnter={() => handleSegmentEnter(segment.id)}
                                onMouseLeave={handleSegmentLeave}
                                onClick={() => handleSegmentClick(segment)}
                            >
                                <span
                                    className="portfolio-legend-dot"
                                    style={{ background: segment.color }}
                                />
                                <span className="portfolio-legend-copy">
                                    <span className="portfolio-legend-label">{segment.label}</span>
                                    <span className="portfolio-legend-meta">
                                        {segment.value} · {pct}%
                                    </span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

export default PortfolioPieChart;
