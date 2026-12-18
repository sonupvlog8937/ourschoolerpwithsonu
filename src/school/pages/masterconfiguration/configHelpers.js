export const field = (key, label, options = {}) => ({ key, label, ...options });
export const simple = (title, label = title) => ({
  title,
  fields: [
    field("name", label, { required: true }),
    field("order", "Order", { type: "number" }),
    field("description", "Description", { multiline: true }),
  ],
  columns: [field("name", label), field("order", "Order"), field("description", "Description")],
});
