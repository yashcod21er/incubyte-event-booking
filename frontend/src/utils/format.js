const LOCALE = "en-IN";

const formatter = (options) => new Intl.DateTimeFormat(LOCALE, options);

const weekday = formatter({ weekday: "long" });
const month = formatter({ month: "short" });
const fullDate = formatter({
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const shortDate = formatter({
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const time = formatter({ hour: "numeric", minute: "2-digit" });

export const formatWeekday = (value) => weekday.format(new Date(value));
export const formatDay = (value) => new Date(value).getDate();
export const formatMonth = (value) => month.format(new Date(value));
export const formatFullDate = (value) => fullDate.format(new Date(value));
export const formatShortDate = (value) => shortDate.format(new Date(value));
export const formatTime = (value) => time.format(new Date(value));

export const formatPrice = (amount) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

export const formatTicketPrice = (amount) =>
  amount === 0 ? "Free" : formatPrice(amount);

export const formatNumber = (value) =>
  new Intl.NumberFormat(LOCALE).format(value);

export const pluralise = (count, singular, plural = `${singular}s`) =>
  `${formatNumber(count)} ${count === 1 ? singular : plural}`;
