import { useEffect } from "react";
import { notification } from "antd";
import { BellFilled, CloseOutlined } from "@ant-design/icons";

const Message = {
  success: "success",
  error: "error",
  info: "info",
  warning: "warning",
};

// One wording for "nothing found" across the app (QA, Dec 2026): screens and
// backend responses use several variants ("Records not Found", "No Record
// Found", "No In Active Cases Found", ...); all of them show as this.
const NOT_FOUND_TEXT = "No Matching Records Found";
const NOT_FOUND_VARIANTS =
  /^\s*(no\s+records?\s+found|records?\s+not\s+found|no\s+in[\s-]?active\s+cases\s+found|no\s+matching\s+records?\s+found)\s*[.!]?\s*$/i;
const normalizeMessage = (message) =>
  typeof message === "string" && NOT_FOUND_VARIANTS.test(message)
    ? NOT_FOUND_TEXT
    : message;

// Kept as a controlled component with the exact same {setOpen, open, message}
// API every caller already uses — antd's notification is an imperative
// singleton, so this wrapper triggers it internally instead of changing
// every call site.
const Notification = ({ setOpen, open, message }) => {
  const handleClose = () => {
    // callers that drive this with a true/false setting must get false back
    // (an object is truthy: it kept the message "open" and re-showed it forever)
    if (typeof open === "boolean") {
      setOpen(false);
      return;
    }
    // Preserved exactly as before — some callers key their own state on
    // "open", others on "flag"; this always writes "flag", a pre-existing
    // inconsistency this wrapper isn't meant to fix.
    setOpen({
      flag: false,
      message: "",
    });
  };

  useEffect(() => {
    if (open && message !== "") {
      // longer messages stay up longer so the whole text can be read
      const text = typeof message === "string" ? message : "";
      const duration = Math.min(8, Math.max(3.5, text.length / 14));
      notification.open({
        title: normalizeMessage(message),
        placement: "topRight",
        duration,
        // antd's own time-left bar along the bottom (coloured in App.less);
        // it pauses, like the auto-close timer, while the pointer is over it
        showProgress: true,
        pauseOnHover: true,
        icon: (
          <span className="app-notification-icon">
            <BellFilled />
          </span>
        ),
        closeIcon: <CloseOutlined />,
        // a raised dark-teal card that flips in (see App.less)
        className: "app-teal-notification",
        onClose: handleClose,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, message]);

  return null;
};

export { Notification, Message };
