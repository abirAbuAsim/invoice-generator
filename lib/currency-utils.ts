export const CURRENCIES = {
    BDT: { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka' },
    USD: { code: 'USD', symbol: '$', name: 'US Dollar' },
    GBP: { code: 'GBP', symbol: '£', name: 'British Pound' },
    EUR: { code: 'EUR', symbol: '€', name: 'Euro' },
    INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    CNY: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
    AUD: { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    CAD: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    CHF: { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
    SEK: { code: 'SEK', symbol: 'kr', name: 'Swedish Krona' },
    NZD: { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
    SGD: { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
    HKD: { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
    NOK: { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone' },
    KRW: { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
    TRY: { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
    RUB: { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
    BRL: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
    ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
    MXN: { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
    AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
    SAR: { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
    THB: { code: 'THB', symbol: '฿', name: 'Thai Baht' },
    MYR: { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
} as const;

export type CurrencyCode = keyof typeof CURRENCIES;

export const formatCurrency = (amount: number, currencyCode: CurrencyCode): string => {
    const currency = CURRENCIES[currencyCode];

    // Format the number based on currency
    const formattedAmount = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);

    return `${currency.symbol}${formattedAmount}`;
};

export const getCurrencySymbol = (currencyCode: CurrencyCode): string => {
    return CURRENCIES[currencyCode]?.symbol || currencyCode;
};

export const getCurrencyName = (currencyCode: CurrencyCode): string => {
    return CURRENCIES[currencyCode]?.name || currencyCode;
};

export const getAllCurrencies = () => {
    return Object.values(CURRENCIES);
};
