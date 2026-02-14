import { formatDistanceToNowStrict, parseISO } from "date-fns";

type NumericFormatOptions = {
  unit: string;
};

const asNumber = (value: string | number) => {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isNaN(numeric) ? null : numeric;
};

const formatWithUnit = (value: string | number, options: NumericFormatOptions) => {
  const numeric = asNumber(value);
  if (numeric === null) {
    return "Unknown";
  }
  return `${numeric.toLocaleString()} ${options.unit}`;
};

export const formatHeight = (height: string | number) =>
  formatWithUnit(height, { unit: "cm" });

export const formatMass = (mass: string | number) =>
  formatWithUnit(mass, { unit: "kg" });

export const formatUpdatedDistance = (isoDate?: string) => {
  if (!isoDate) return "Updated just now";
  try {
    return `Updated ${formatDistanceToNowStrict(parseISO(isoDate), {
      addSuffix: true,
    })}`;
  } catch {
    return "Updated recently";
  }
};

export const titleCase = (value: string) => {
  if (!value) return "Unknown";
  return value
    .split(" ")
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");
};
