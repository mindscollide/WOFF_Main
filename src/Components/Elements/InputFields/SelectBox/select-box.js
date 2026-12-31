import React, { memo } from "react";
import { Select } from "antd";
import { DownOutlined } from "@ant-design/icons";
import styles from "../../floating-label.module.css";

const content = ["No Data Found"];

// MUI's Autocomplete is object-based: options={items}, value={theActualItem},
// onChange(event, newValue). antd's Select is value-based: options must be
// {label, value} pairs, and `value` must match one option's primitive
// `value`. Rather than changing the ~68 call sites that pass raw objects/
// strings and expect the real item back in `change`, the index of each
// option in the `option` array is used as antd's primitive `value` — purely
// an internal implementation detail, invisible to callers.
const getOptionLabel = (item, propertyName) => {
  if (item && item[propertyName]) {
    return typeof item[propertyName] === "string" ||
      item[propertyName] instanceof String
      ? item[propertyName]
      : "";
  }
  return item && (typeof item === "string" || item instanceof String)
    ? item
    : "";
};

const SelectBox = memo(
  ({
    size,
    name,
    value,
    option,
    label,
    width,
    required,
    placeholder,
    change,
    focus,
    propertyName,
    disable,
    // nativeRequired: let the browser block the form's submit with its own
    // "Please fill out this field" bubble while nothing is picked
    nativeRequired,
    // error / helperText: red border and a message under the field
    error,
    helperText,
    // reselect: also call `change` when the item already shown is picked
    // again (antd's onChange skips that)
    reselect,
  }) => {
    const options = option ? option : content;
    const isEmptyValue =
      value === "" ||
      value === undefined ||
      (Array.isArray(value) && value.length === 0);
    const selectedIndex = isEmptyValue
      ? undefined
      : (() => {
          // callers pass either the option itself or just its label/title
          // (e.g. value={form.AdvanceClassificationID} holding "Loss")
          const exact = options.findIndex((item) => item === value);
          if (exact !== -1) return exact;
          const label = getOptionLabel(value, propertyName) || value;
          return options.findIndex(
            (item) => getOptionLabel(item, propertyName) === label
          );
        })();

    const antdOptions = options.map((item, idx) => ({
      value: idx,
      label: getOptionLabel(item, propertyName),
    }));

    // MUI's Autocomplete onChange was (event, newValue). Most callers read
    // e.target.id / e.target.name (e.g. id.includes("ManagementUnitID")) to
    // know which field changed, so pass an event-like object carrying this
    // field's name instead of null (null made those handlers throw, so the
    // picked value was never stored and Search sent empty filters).
    const fieldEvent = (item) => ({
      target: { id: name || "", name: name || "", value: item },
    });
    const handleChange = (idx) => {
      const item = idx === undefined ? null : options[idx];
      change(fieldEvent(item), item);
    };

    const hasValue = selectedIndex !== undefined && selectedIndex !== -1;
    return (
      <div
        className={label ? styles.wrapper : undefined}
        style={nativeRequired ? { position: "relative" } : undefined}
      >
        {label ? (
          <span className={styles.floatingLabel}>
            {label}
            {required ? <span style={{ color: "#FC4343" }}> *</span> : null}
          </span>
        ) : null}
        <Select
          showSearch
          // same arrow on every dropdown: down, flips up while open (App.less)
          suffixIcon={<DownOutlined className="select-arrow" />}
          allowClear
          disabled={disable}
          onFocus={focus}
          id={name}
          status={error ? "error" : undefined}
          value={selectedIndex === -1 ? undefined : selectedIndex}
          placeholder={placeholder && placeholder}
          size="large"
          options={antdOptions}
          // `width` is never actually passed by any real caller — MUI's
          // Autocomplete defaulted to filling its container; antd's Select
          // doesn't, so without an explicit 100% fallback it was rendering
          // at its own intrinsic width instead of the Col's full width.
          style={{ width: width ? width : "100%" }}
          onChange={handleChange}
          onSelect={(idx) => {
            if (reselect && idx === selectedIndex) handleChange(idx);
          }}
          onClear={() => change(fieldEvent(null), null)}
          filterOption={(input, opt) =>
            (opt?.label ?? "").toLowerCase().includes(input.toLowerCase())
          }
        />
        {nativeRequired ? (
          // invisible stand-in the browser can validate (antd's Select has no
          // native input that takes part in form validation)
          <input
            tabIndex={-1}
            aria-hidden="true"
            required
            value={hasValue ? "picked" : ""}
            onChange={() => {}}
            style={{
              position: "absolute",
              left: 12,
              bottom: 0,
              width: 1,
              height: 1,
              opacity: 0,
              pointerEvents: "none",
              border: 0,
              padding: 0,
            }}
          />
        ) : null}
        {error && helperText ? (
          <div style={{ color: "#FC4343", fontSize: "0.75rem" }}>
            {helperText}
          </div>
        ) : null}
      </div>
    );
  }
);

export default SelectBox;
