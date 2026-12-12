import { addDays, endOfDayIso, startOfDayIso, toDateInput } from "../../utils/dates";

const FILTER_NAMES = [
  "name",
  "venue",
  "category",
  "startDate",
  "endDate",
  "minPrice",
  "maxPrice",
];

export const EMPTY_FILTERS = Object.fromEntries(FILTER_NAMES.map((name) => [name, ""]));

const withoutBlanks = (filters) =>
  Object.fromEntries(
    Object.entries(filters)
      .map(([name, value]) => [name, value.trim()])
      .filter(([, value]) => value)
  );

export const readFilters = (searchParams) =>
  Object.fromEntries(FILTER_NAMES.map((name) => [name, searchParams.get(name) ?? ""]));

export const toSearchParams = withoutBlanks;

export const hasFilters = (filters) => Object.keys(withoutBlanks(filters)).length > 0;

export const toApiParams = (filters) => {
  const params = withoutBlanks(filters);

  if (params.startDate) params.startDate = startOfDayIso(params.startDate);
  if (params.endDate) params.endDate = endOfDayIso(params.endDate);

  return params;
};

export const validateFilters = ({ startDate, endDate, minPrice, maxPrice }) => {
  const errors = {};

  if (startDate && endDate && startDate > endDate) {
    errors.endDate = "Choose a date on or after the start date.";
  }

  if (Number(minPrice) < 0) errors.minPrice = "Enter 0 or more.";

  if (Number(maxPrice) < 0) {
    errors.maxPrice = "Enter 0 or more.";
  } else if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    errors.maxPrice = "Enter at least the minimum price.";
  }

  return errors;
};

const SUNDAY = 0;
const SATURDAY = 6;

const getWeekend = (today) => {
  const day = today.getDay();

  if (day === SUNDAY) return [today, today];

  const saturday = addDays(today, SATURDAY - day);
  return [saturday, addDays(saturday, 1)];
};

/** Shortcuts that fill in both dates. */
export const getDateShortcuts = (today = new Date()) =>
  [
    ["This weekend", getWeekend(today)],
    ["Next 7 days", [today, addDays(today, 6)]],
    ["Next 30 days", [today, addDays(today, 29)]],
  ].map(([label, [start, end]]) => ({
    label,
    startDate: toDateInput(start),
    endDate: toDateInput(end),
  }));
