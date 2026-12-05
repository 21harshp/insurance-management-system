const iconPaths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    diagonal: 'M6 18 18 6M8 6h10v10',
    download: 'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',
    grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
    health: 'M3 12h4l3-6 4 12 3-6h4',
    motor: 'M5 17v2m14-2v2M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4H3zm0 0h18M7 15h1m8 0h1',
    life: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-4',
    tasks: 'M9 11l3 3 8-8m0 7v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9',
    calendar: 'M7 3v4m10-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 9h2m4 0h2m-8 3h2',
    document: 'M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10m-7-7v7h7m-7-7 7 7M8 14h8m-8 3h5',
    phone: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 15h2',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'm6 6 12 12M18 6 6 18',
    arrowLeft: 'M20 12H4m6 6-6-6 6-6',
    chevron: 'm6 9 6 6 6-6',
    more: 'M4.5 12h1m6 0h1m6 0h1',
    plus: 'M12 5v14M5 12h14',
    check: 'm5 12 4 4L19 6',
    edit: 'm13.5 6.5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z',
    delete: 'M3 6h18M9 6V4h6v2m4 0-1 15H6L5 6m5 4v7m4-7v7',
    key: 'M13.5 9.5a5 5 0 1 0-5 5l2 .5 2 2h2v2h3v-3l-5-5Z',
    clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    birthday: 'M3 21h18M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 16l2 1 2-1 3 1 3-1 2 1 2-1M9 12V9m6 3V9m-3 3V7m0-3v.5',
    message: 'M4 5h16v11H7l-3 3V5Zm4 4h8m-8 3h5',
    upload: 'M12 16V4m-4 4 4-4 4 4M5 16v4h14v-4',
    retry: 'M20 7v5h-5m5 0a8 8 0 1 0-2.3 5.7',
    logout: 'M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4m3-8h9m-4-4 4 4-4 4',
    staff: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 4a4 4 0 0 1 0 7.8M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    eye: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Zm12.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    eyeOff: 'm3 3 18 18M10.5 6.1 12 6c6.4 0 10 6 10 6a14 14 0 0 1-2.5 2.9M16.9 16.8A10 10 0 0 1 12 18c-6.4 0-10-6-10-6a14.2 14.2 0 0 1 3.8-3.8',
    lock: 'M6 11h12a1 1 0 0 1 1 1v8H5v-8a1 1 0 0 1 1-1Zm2 0V8a4 4 0 0 1 8 0v3m-4 4v2',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 4v-4m0-4h.01',
    warning: 'M12 3 2 21h20L12 3Zm0 6v5m0 3h.01',
};

const Icon = ({ name, size = 20, className }) => (
    <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d={iconPaths[name]} />
    </svg>
);

export default Icon;
