// Utility functions for formatting numbers and prices

/**
 * Format a number with Persian locale (commas every 3 digits)
 * @param num - Number to format
 * @returns Formatted string without decimals
 */
export function formatNumber(num: number | undefined | null): string {
    if (num === undefined || num === null) return '۰';
    return Math.floor(num).toLocaleString('fa-IR');
}

/**
 * Format price in Tomans with Persian numbers
 * @param amount - Amount in Rials (divide by 10 to get Tomans)
 * @param showUnit - Whether to show "تومان" unit
 * @returns Formatted price string
 */
export function formatPrice(amount: number | undefined | null, showUnit = true): string {
    if (amount === undefined || amount === null || amount === 0) return 'توافقی';
    const tomans = Math.floor(amount);
    const formatted = tomans.toLocaleString('fa-IR');
    return showUnit ? `${formatted} تومان` : formatted;
}

/**
 * Format price in millions (for budgets)
 * @param amount - Amount in base unit
 * @returns Formatted string like "۵۰ - ۱۰۰ میلیون تومان"
 */
export function formatBudget(min?: number, max?: number): string {
    if (!min && !max) return 'توافقی';

    const minMillion = min ? Math.floor(min / 10000000) : null;
    const maxMillion = max ? Math.floor(max / 10000000) : null;

    if (minMillion && maxMillion) {
        return `${minMillion.toLocaleString('fa-IR')} - ${maxMillion.toLocaleString('fa-IR')} میلیون تومان`;
    } else if (minMillion) {
        return `از ${minMillion.toLocaleString('fa-IR')} میلیون تومان`;
    } else if (maxMillion) {
        return `تا ${maxMillion.toLocaleString('fa-IR')} میلیون تومان`;
    }
    return 'توافقی';
}

/**
 * Format short budget (for cards)
 * @param min - Min budget
 * @param max - Max budget  
 * @returns Short format like "۵۰-۱۰۰ تومان"
 */
export function formatBudgetShort(min?: number, max?: number): string {
    if (!min && !max) return 'توافقی';

    const minMillion = min ? Math.floor(min / 10000000) : null;
    const maxMillion = max ? Math.floor(max / 10000000) : null;

    if (minMillion && maxMillion) {
        return `${minMillion.toLocaleString('fa-IR')}-${maxMillion.toLocaleString('fa-IR')} تومان`;
    } else if (minMillion) {
        return `از ${minMillion.toLocaleString('fa-IR')} تومان`;
    } else if (maxMillion) {
        return `تا ${maxMillion.toLocaleString('fa-IR')} تومان`;
    }
    return 'توافقی';
}

/**
 * Parse a formatted number string back to number
 * @param str - Formatted string with commas or Persian digits
 * @returns Number value
 */
export function parseFormattedNumber(str: string): number {
    if (!str) return 0;
    // Remove commas and convert Persian digits to English
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    let result = str.replace(/,/g, '');
    for (let i = 0; i < 10; i++) {
        result = result.replace(new RegExp(persianDigits[i], 'g'), i.toString());
    }
    return parseInt(result, 10) || 0;
}

/**
 * Format input value for display (live formatting)
 * @param value - Current input value
 * @returns Formatted string with commas
 */
export function formatInputNumber(value: string): string {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    // Format with commas
    return parseInt(digits, 10).toLocaleString('en-US');
}
