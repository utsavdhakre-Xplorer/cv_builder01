import React from "react";
import Select from "react-select";
import "../../styles/editStyle.css";
import { THEME_OPTIONS } from "../../constants/themes.js";

export const FONT_OPTIONS = [
  { label: "Georgia (Classic Serif)", value: "Georgia" },
  { label: "Times New Roman", value: "Times New Roman" },
  { label: "Arial (Clean Sans-Serif)", value: "Arial" },
  { label: "Calibri (Modern Office)", value: "Calibri" },
  { label: "Cambria (Academic)", value: "Cambria" },
  { label: "Helvetica (Minimalist)", value: "Helvetica" },
  { label: "Garamond (Elegant)", value: "Garamond" },
  { label: "Trebuchet MS (Tech)", value: "Trebuchet MS" },
];

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    borderRadius: 8,
    borderColor: state.isFocused ? "#3b82f6" : "#d1d5db",
    boxShadow: state.isFocused ? "0 0 0 3px rgba(59,130,246,0.12)" : "none",
    "&:hover": { borderColor: "#9ca3af" },
  }),
  valueContainer: (base) => ({ ...base, padding: "0 10px" }),
  menu: (base) => ({ ...base, borderRadius: 8, zIndex: 20 }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected ? "#e5efff" : state.isFocused ? "#f5f8ff" : "#fff",
    color: "#1f2937",
  }),
};

const SliderRow = ({ label, value, min, max, step, unit, onChange }) => (
  <div className="style-row">
    <label className="style-label">{label} <span style={{ fontWeight: 700, color: "#3b82f6" }}>{value}{unit}</span></label>
    <div className="style-control">
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#3b82f6" }}
      />
    </div>
  </div>
);

const EditStylePanel = ({ customStyles, setCustomStyles }) => {
  const update = (key, value) => {
    setCustomStyles((prev) => ({ ...prev, [key]: value }));
  };

  const applyTheme = (option) => {
    if (!option) return;
    setCustomStyles((prev) => ({
      ...prev,
      themeId: option.value,
      ...option.theme,
    }));
  };

  return (
    <section className="edit-style-panel">
      <div className="edit-style-header">
        <h2>Style</h2>
        <p>Customize theme, fonts, and typography.</p>
      </div>

      <div className="edit-style-grid">

        {/* Theme */}
        <div className="style-section-label">🎨 Theme</div>
        <div className="style-row">
          <label className="style-label">Color Theme</label>
          <div className="style-control">
            <Select
              options={THEME_OPTIONS}
              styles={selectStyles}
              value={THEME_OPTIONS.find((x) => x.value === customStyles.themeId)}
              onChange={applyTheme}
            />
          </div>
        </div>

        {/* Custom color pickers */}
        <div className="style-row">
          <label className="style-label">Accent Color</label>
          <div className="style-control color-row">
            <input type="color" value={customStyles.accentColor || "#2563eb"} onChange={(e) => update("accentColor", e.target.value)} />
            <span className="color-value">{customStyles.accentColor || "#2563eb"}</span>
          </div>
        </div>
        <div className="style-row">
          <label className="style-label">Heading Color</label>
          <div className="style-control color-row">
            <input type="color" value={customStyles.headingColor || "#1f2937"} onChange={(e) => update("headingColor", e.target.value)} />
            <span className="color-value">{customStyles.headingColor || "#1f2937"}</span>
          </div>
        </div>
        <div className="style-row">
          <label className="style-label">Text Color</label>
          <div className="style-control color-row">
            <input type="color" value={customStyles.textColor || "#374151"} onChange={(e) => update("textColor", e.target.value)} />
            <span className="color-value">{customStyles.textColor || "#374151"}</span>
          </div>
        </div>

        {/* Typography */}
        <div className="style-section-label">✍️ Typography</div>
        <div className="style-row">
          <label className="style-label">Font Family</label>
          <div className="style-control">
            <Select
              options={FONT_OPTIONS}
              styles={selectStyles}
              value={FONT_OPTIONS.find((x) => x.value === customStyles.fontFamily) || FONT_OPTIONS[0]}
              onChange={(option) => update("fontFamily", option?.value || FONT_OPTIONS[0].value)}
            />
          </div>
        </div>

        <SliderRow
          label="Body Font Size"
          value={customStyles.fontSize || 12}
          min={10} max={16} step={1} unit="pt"
          onChange={(v) => update("fontSize", v)}
        />
        <SliderRow
          label="Line Height"
          value={customStyles.lineHeight || 1.4}
          min={1.0} max={2.0} step={0.1} unit="×"
          onChange={(v) => update("lineHeight", v)}
        />

        {/* Page Size */}
        <div className="style-section-label">📄 Page Size</div>
        <div className="style-row">
          <label className="style-label">Page Format</label>
          <div className="style-control">
            <div className="page-size-toggle">
              {["A4", "US Letter"].map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`page-size-btn ${(customStyles.pageSize || "A4") === size ? "active" : ""}`}
                  onClick={() => update("pageSize", size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default EditStylePanel;
