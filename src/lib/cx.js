/** Join class names, skipping falsy values: cx("a", isOn && "b") */
export const cx = (...names) => names.filter(Boolean).join(" ");
