import React from "react";
import { Table, Tooltip } from "antd";
import "./table.css";

// Column headers stay on one line (see table.css). A text title longer than
// MAX_TITLE_WORDS words is cut to that many words + "…", with the full title in
// a tooltip.
const MAX_TITLE_WORDS = 15;

const limitTitle = (title) => {
  if (typeof title !== "string") return title;
  const words = title.trim().split(/\s+/);
  if (words.length <= MAX_TITLE_WORDS) return title;
  return (
    <Tooltip title={title}>
      <span>{words.slice(0, MAX_TITLE_WORDS).join(" ")}…</span>
    </Tooltip>
  );
};

const formatColumns = (columns) =>
  Array.isArray(columns)
    ? columns.map((col) => ({
        ...col,
        title: limitTitle(col.title),
        ...(col.children ? { children: formatColumns(col.children) } : {}),
      }))
    : columns;

const CustomTable = ({
  columns,
  rows,
  pagination,
  scroll,
  rowSelection,
  id,
  className,
}) => {
  return (
    <Table
      className={className}
      // striped rows (see table.css); no `bordered` — tables have no grid lines
      rowClassName={(record, index) =>
        index % 2 === 0 ? "rowColor" : "rowColor rowColorAlt"
      }
      rowSelection={rowSelection}
      columns={formatColumns(columns)}
      dataSource={rows}
      pagination={pagination}
      // single-line headers can be wide: scroll sideways inside the table
      // instead of overflowing the page
      scroll={{ x: "max-content", ...scroll }}
    />
  );
};

export default CustomTable;
