// Har master-configuration page ka apna 3-colour theme: [primary, secondary, tertiary]
// Naya page add karna ho to yahan ek line add kar do, baaki UI automatically us colour me ban jayegi.
const themes = {
  department:             ["#4f46e5", "#2563eb", "#06b6d4"], // indigo -> blue -> cyan
  designation:            ["#0d9488", "#0891b2", "#6366f1"], // teal -> cyan -> indigo
  disabilities:           ["#e11d48", "#f97316", "#f59e0b"], // rose -> orange -> amber
  "hobby-group":          ["#c026d3", "#7c3aed", "#ec4899"], // fuchsia -> violet -> pink
  "house-name":           ["#059669", "#65a30d", "#0ea5e9"], // emerald -> lime -> sky
  "payment-method":       ["#2563eb", "#0ea5e9", "#10b981"], // blue -> sky -> green
  religion:               ["#d97706", "#f43f5e", "#8b5cf6"], // amber -> rose -> violet
  "biometric-device":     ["#0e7490", "#6366f1", "#22c55e"], // deep cyan -> indigo -> green
  "enquiry-sources":      ["#0284c7", "#6366f1", "#ec4899"], // sky -> indigo -> pink
  "school-config":        ["#6d28d9", "#2563eb", "#14b8a6"], // violet -> blue -> teal
  "sms-template":         ["#db2777", "#f97316", "#8b5cf6"], // pink -> orange -> violet
  "working-days-template":["#65a30d", "#0d9488", "#2563eb"], // lime -> teal -> blue
  "app-version":          ["#7e22ce", "#db2777", "#f59e0b"], // purple -> pink -> amber
  boards:                 ["#ea580c", "#16a34a", "#2563eb"], // orange -> green -> blue
  "library-setting":      ["#b45309", "#059669", "#0ea5e9"], // bronze -> emerald -> sky
  "enquiry-statuses":     ["#dc2626", "#f59e0b", "#10b981"], // red -> amber -> green
  "general-settings":     ["#1e40af", "#7c3aed", "#06b6d4"], // navy -> violet -> cyan
  "sms-settings":         ["#16a34a", "#0ea5e9", "#8b5cf6"], // green -> sky -> violet
  "online-payment":       ["#0f766e", "#2563eb", "#f59e0b"], // deep teal -> blue -> gold
  "school-shifts":        ["#f59e0b", "#ef4444", "#7c3aed"], // sunrise: amber -> red -> violet
  caste:                  ["#92400e", "#b45309", "#d97706"], // brown -> bronze -> amber
  "school-group":         ["#334155", "#475569", "#0ea5e9"], // slate -> slate -> sky
  "mail-settings":        ["#0284c7", "#6366f1", "#0ea5e9"], // sky -> indigo -> sky
  "certificate-settings": ["#b45309", "#d97706", "#f59e0b"], // bronze -> amber -> gold
  "id-card-settings":     ["#0f766e", "#0891b2", "#6366f1"], // deep teal -> cyan -> indigo
  "user-status":          ["#dc2626", "#f59e0b", "#16a34a"], // red -> amber -> green
  "class-subject":        ["#2563eb", "#0d9488", "#7c3aed"], // blue -> teal -> violet
  "student-subject":      ["#0891b2", "#4f46e5", "#db2777"], // cyan -> indigo -> pink
  "school-setup":         ["#1e40af", "#0284c7", "#0d9488"], // navy -> sky -> teal
  "student-config":       ["#059669", "#65a30d", "#e11d48"], // emerald -> lime -> rose
  "staff-config":         ["#4f46e5", "#7c3aed", "#0ea5e9"], // indigo -> violet -> sky
  "fee-payment":          ["#16a34a", "#2563eb", "#f59e0b"], // green -> blue -> gold
  "sms-communication":    ["#db2777", "#f97316", "#8b5cf6"], // pink -> orange -> violet
  "other-settings":       ["#475569", "#64748b", "#0ea5e9"], // slate -> grey -> sky
  default:                ["#4f46e5", "#7c3aed", "#ec4899"],
};

export const getTheme = (module) => {
  const [c1, c2, c3] = themes[module] || themes.default;
  return {
    c1,
    c2,
    c3,
    gradient: `linear-gradient(120deg, ${c1} 0%, ${c2} 55%, ${c3} 100%)`,
    gradientSoft: `linear-gradient(135deg, ${c1}, ${c2})`,
    pageBg: `radial-gradient(900px 420px at 0% 0%, ${c1}1f 0%, transparent 60%), radial-gradient(800px 420px at 100% 0%, ${c3}1f 0%, transparent 60%), radial-gradient(900px 500px at 50% 100%, ${c2}18 0%, transparent 60%), #f8fafc`,
  };
};

export default themes;
