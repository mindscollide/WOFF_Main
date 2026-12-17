// Shared client-side search used by the list screens (Search / Reset buttons).
// Case-insensitive "contains"; null/undefined fields are skipped (no crash);
// commas are ignored so "1,000" matches 1000; dates stored as YYYYMMDD also
// match the on-screen DD-MM-YYYY form.
const normalize = (value) => String(value).toLowerCase().replace(/,/g, "").trim();

const displayDate = (value) => {
  const raw = String(value).trim();
  return /^\d{8}$/.test(raw)
    ? `${raw.slice(6, 8)}-${raw.slice(4, 6)}-${raw.slice(0, 4)}`
    : raw;
};

export const rowMatchesSearch = (row, term, fields, dateFields = []) => {
  const needle = normalize(term);
  if (!needle) return true;
  const hit = (value) =>
    value !== null && value !== undefined && normalize(value).includes(needle);
  return (
    fields.some((field) => hit(row[field])) ||
    dateFields.some(
      (field) =>
        row[field] !== null &&
        row[field] !== undefined &&
        hit(displayDate(row[field]))
    )
  );
};

// fields every write-off list searches on
export const WRITE_OFF_SEARCH_FIELDS = [
  "miSysCode",
  "wofCode",
  "name",
  "fraPrincipal",
  "fraTotal",
  "principal",
  "sanctionAmount",
  "dateOfWriteoff",
];
export const WRITE_OFF_DATE_FIELDS = ["dateOfWriteoff"];
