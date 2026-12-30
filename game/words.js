// Every text a player sees goes through T(). {a}, {n} and so on stand for a word or a number: T('Take: {a}', { a: 'Shawl' }).
export const T = (text, vars) => !text ? '' : vars ? text.replace(/\{(\w+)\}/g, (all, k) => k in vars ? vars[k] : all) : text;
