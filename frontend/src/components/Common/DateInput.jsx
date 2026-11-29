import { useLayoutEffect, useRef, useState } from 'react';

const displayDate = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
};

const parseDate = (text) => {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
    if (!match || match[3] === '0000') return '';
    const iso = `${match[3]}-${match[2]}-${match[1]}`;
    const date = new Date(iso);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : '';
};

const DateInput = ({ id, name, value = '', onChange, required, className }) => {
    const [draft, setDraft] = useState(null);
    const inputRef = useRef(null);
    const text = draft?.value === value ? draft.text : displayDate(value || '');

    useLayoutEffect(() => {
        const invalid = text && !parseDate(text);
        inputRef.current.setCustomValidity(invalid ? 'Enter a valid date in DD/MM/YYYY format.' : '');
    }, [text]);

    const handleInputChange = (event) => {
        const digits = event.target.value.replace(/\D/g, '').slice(0, 8);
        const nextText = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
        const nextValue = parseDate(nextText);
        setDraft({ value: nextValue, text: nextText });
        onChange({ target: { name, value: nextValue } });
    };

    return (
        <input
            ref={inputRef}
            id={id}
            type="text"
            inputMode="numeric"
            name={name}
            className={className}
            value={text}
            onChange={handleInputChange}
            placeholder="DD/MM/YYYY"
            maxLength={10}
            required={required}
        />
    );
};

export default DateInput;
