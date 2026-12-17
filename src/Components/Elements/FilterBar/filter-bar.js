import React from "react";
import { Select } from "antd";
import { DownOutlined } from "@ant-design/icons";
import styles from "../floating-label.module.css";
const { Option } = Select;

// Duration filter on the list pages. Looks like the other fields (TextField,
// SelectBox): the label sits as a chip on the top border, full column width,
// 40px tall, with the shared dropdown arrow (flips up while open, App.less).
// `label` falls back to `placeholder`, so every existing caller
// ("Filter by Duration") gets its label without changes.
const FilterBar = ({ change, Options, placeholder, defaultValue, value, label }) => {
  const fieldLabel = label || placeholder;
  return (
    <div className={fieldLabel ? styles.wrapper : undefined}>
      {fieldLabel ? (
        <span className={styles.floatingLabel}>{fieldLabel}</span>
      ) : null}
      <Select
        onChange={(value) => change(value)}
        suffixIcon={<DownOutlined className="select-arrow" />}
        style={Style.FieldStyle}
        size="large"
        placeholder={placeholder}
        defaultValue={defaultValue}
        // optional: pass `value` to control it (e.g. Reset puts it back)
        {...(value !== undefined ? { value } : {})}
        optionFilterProp="children"
        filterOption={(input, option) =>
          option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
        }
      >
        {Options
          ? Options.map((item, index) => {
              return (
                <Option key={index} value={item.value}>
                  {item.title}
                </Option>
              );
            })
          : null}
      </Select>
    </div>
  );
};
const Style = {
  FieldStyle: {
    width: "100%",
    height: 40, // same as TextField (antd "large" input)
  },
};
export default FilterBar;
