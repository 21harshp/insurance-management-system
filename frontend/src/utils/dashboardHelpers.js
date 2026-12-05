/** Today through +7 days (inclusive) */
export const getBirthdayWindowRange = (referenceDate = new Date()) => {
    const start = new Date(referenceDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    end.setHours(23, 59, 59, 999);
    return { start, end };
};

/** @deprecated Use getBirthdayWindowRange */
export const getWeekRange = getBirthdayWindowRange;

/** Whether month/day of dob falls on any day in [rangeStart, rangeEnd] */
export const isBirthdayInWeek = (dob, weekStart, weekEnd) => {
    if (!dob) return false;
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return false;

    const cursor = new Date(weekStart);
    cursor.setHours(12, 0, 0, 0);
    const end = new Date(weekEnd);
    end.setHours(12, 0, 0, 0);

    while (cursor <= end) {
        if (
            cursor.getMonth() === birth.getMonth() &&
            cursor.getDate() === birth.getDate()
        ) {
            return true;
        }
        cursor.setDate(cursor.getDate() + 1);
    }
    return false;
};

export const getLifePolicyEndDate = (policy) => {
    const parts = policy?.planTermPPT?.split('/');
    if (!parts || parts.length < 2 || !policy?.dateOfCommencement) return null;
    const termYears = parseInt(parts[1], 10);
    if (Number.isNaN(termYears) || termYears <= 0) return null;
    const end = new Date(policy.dateOfCommencement);
    if (Number.isNaN(end.getTime())) return null;
    end.setFullYear(end.getFullYear() + termYears);
    return end;
};

export const getPolicyEndDate = (policy, type) => {
    if (type === 'life') return getLifePolicyEndDate(policy);
    return policy?.policyEndDate ? new Date(policy.policyEndDate) : null;
};

export const isExpiringInMonth = (endDate, referenceDate = new Date()) => {
    if (!endDate) return false;
    const end = new Date(endDate);
    if (Number.isNaN(end.getTime())) return false;
    return (
        end.getMonth() === referenceDate.getMonth() &&
        end.getFullYear() === referenceDate.getFullYear()
    );
};

export const formatDisplayDate = (date, timeZone) => {
    if (!date) return '—';
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone,
    });
};

const customerKey = (name, mobile, dob) =>
    `${(name || '').trim().toLowerCase()}|${(mobile || '').trim()}|${dob ? new Date(dob).toISOString().slice(0, 10) : ''}`;

const personKey = (name, mobile, dob, personType) =>
    `${personType}|${customerKey(name, mobile, dob)}`;

const getBirthdaySortKey = (dob, rangeStart, rangeEnd) => {
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return 0;
    const cursor = new Date(rangeStart);
    cursor.setHours(12, 0, 0, 0);
    const end = new Date(rangeEnd);
    end.setHours(12, 0, 0, 0);
    while (cursor <= end) {
        if (cursor.getMonth() === birth.getMonth() && cursor.getDate() === birth.getDate()) {
            return cursor.getTime();
        }
        cursor.setDate(cursor.getDate() + 1);
    }
    return 0;
};

/** Collect unique policy holders and nominees with birthdays from today through +7 days */
export const getBirthdaysThisWeek = (healthPolicies, motorPolicies, lifePolicies, weekRange) => {
    const seen = new Set();
    const customers = [];

    const addPerson = (name, mobile, dob, insuranceType, policyRef, personType) => {
        if (!isBirthdayInWeek(dob, weekRange.start, weekRange.end)) return;
        const key = personKey(name, mobile, dob, personType);
        if (seen.has(key)) return;
        seen.add(key);
        customers.push({
            id: key,
            name: name || 'Unknown',
            mobile: mobile || '—',
            dob: new Date(dob),
            insuranceType,
            personType,
            policyHolderName: policyRef.policyHolderName || '',
            policyRef,
        });
    };

    healthPolicies.forEach((p) => {
        addPerson(p.policyHolderName, p.mobileNumber, p.policyHolderDOB, 'health', p, 'holder');
        addPerson(p.nomineeName, p.mobileNumber, p.nomineeDOB, 'health', p, 'nominee');
    });
    motorPolicies.forEach((p) => {
        addPerson(p.policyHolderName, p.mobileNumber, p.policyHolderDOB, 'motor', p, 'holder');
        addPerson(p.nomineeName, p.mobileNumber, p.nomineeDOB, 'motor', p, 'nominee');
    });
    lifePolicies.forEach((p) => {
        addPerson(p.policyHolderName, p.mobileNumber, p.dateOfBirth, 'life', p, 'holder');
        addPerson(p.nomineeName, p.mobileNumber, p.nomineeDOB, 'life', p, 'nominee');
    });

    customers.sort((a, b) => {
        const keyA = getBirthdaySortKey(a.dob, weekRange.start, weekRange.end);
        const keyB = getBirthdaySortKey(b.dob, weekRange.start, weekRange.end);
        if (keyA !== keyB) return keyA - keyB;
        return a.name.localeCompare(b.name);
    });

    return customers;
};

/** Policies expiring in the current month, sorted by end date ascending */
export const getExpiringThisMonth = (healthPolicies, motorPolicies, lifePolicies, referenceDate = new Date()) => {
    const items = [];

    const pushPolicy = (policy, type, endDate) => {
        if (!isExpiringInMonth(endDate, referenceDate)) return;
        items.push({
            id: `${type}-${policy._id}`,
            type,
            name: policy.policyHolderName || 'Unknown',
            mobile: policy.mobileNumber || '—',
            endDate: new Date(endDate),
            policy,
            label:
                type === 'health'
                    ? 'Health'
                    : type === 'motor'
                        ? 'Motor'
                        : 'Life',
            detail:
                type === 'motor'
                    ? policy.registrationNumber || policy.policyNumber
                    : type === 'life'
                        ? policy.policyNumber
                        : policy.companyName,
        });
    };

    healthPolicies.forEach((p) => pushPolicy(p, 'health', p.policyEndDate));
    motorPolicies.forEach((p) => pushPolicy(p, 'motor', p.policyEndDate));
    lifePolicies.forEach((p) => {
        const end = getLifePolicyEndDate(p);
        if (end) pushPolicy(p, 'life', end);
    });

    items.sort((a, b) => a.endDate - b.endDate);
    return items;
};

export const INSURANCE_TYPE_LABELS = {
    health: 'Health',
    motor: 'Motor',
    life: 'Life',
};

/** Normalize mobile for WhatsApp (defaults 10-digit numbers to India +91) */
export const formatWhatsAppNumber = (mobile) => {
    if (!mobile) return null;
    const digits = String(mobile).replace(/\D/g, '');
    if (!digits) return null;
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
    if (digits.length === 12 && digits.startsWith('91')) return digits;
    if (digits.length >= 11) return digits;
    return null;
};

export const DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE =
    `Dear {customer_name},\n\n` +
    `Wishing you a very Happy Birthday! 🎉\n\n` +
    `May this special day bring you joy, good health, and prosperity. ` +
    `Have a wonderful year ahead!\n\n` +
    `Warm regards.`;

export const getBirthdayWhatsAppMessage = (
    customerName,
    template = DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE
) => {
    const name = String(customerName || 'there').trim() || 'there';
    return String(template || DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE)
        .replace(/\{\s*customer_name\s*\}/gi, name);
};

export const getBirthdayWhatsAppUrl = (customerName, mobile, template) => {
    const phone = formatWhatsAppNumber(mobile);
    if (!phone) return null;
    const message = getBirthdayWhatsAppMessage(customerName, template);
    // The wa.me redirect can corrupt emoji in prefilled messages.
    return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
};
