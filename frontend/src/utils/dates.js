const pad = (value) => String(value).padStart(2, "0");

/** Local calendar day as YYYY-MM-DD, the format date inputs use. */
export const toDateInput = (value) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** Local date and time as YYYY-MM-DDTHH:mm, the format datetime-local inputs use. */
export const toDateTimeInput = (value) => {
  const date = new Date(value);
  return `${toDateInput(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const addDays = (value, days) => {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
};

/**
 * The API reads a bare YYYY-MM-DD as midnight UTC, which cuts events off the
 * ends of the range. These send the user's whole local day instead.
 */
export const startOfDayIso = (day) => new Date(`${day}T00:00:00`).toISOString();
export const endOfDayIso = (day) => new Date(`${day}T23:59:59.999`).toISOString();
