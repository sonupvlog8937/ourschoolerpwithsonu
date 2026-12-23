import React from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

/**
 * Small reusable date field for account report filters.
 * `value`/`onChange` work with "YYYY-MM-DD" strings (empty string = unset).
 */
export default function AccountDateField({ label, value, onChange, width = 150, height = 36 }) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label}
        value={value ? dayjs(value) : null}
        onChange={(d) => onChange(d && d.isValid() ? d.format("YYYY-MM-DD") : "")}
        slotProps={{
          textField: {
            size: "small",
            placeholder: label,
            sx: {
              width,
              "& .MuiInputBase-input": { fontSize: 12 },
              "& .MuiOutlinedInput-root": { height },
            },
          },
        }}
      />
    </LocalizationProvider>
  );
}

AccountDateField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  height: PropTypes.number,
};
