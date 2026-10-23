"use client";

export function DigitField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const glyphs = value.length ? value.split("") : ["0"];

  return (
    <label className="digit-field">
      <span className="meta">{label}</span>
      <span className="digit-row" aria-hidden="true">
        {glyphs.map((glyph, index) => (
          <span className="digit-glyph" key={`${index}-${glyph}`}>
            {glyph}
          </span>
        ))}
      </span>
      <input
        className="digit-native"
        type="number"
        min={1}
        step={1}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        required
      />
    </label>
  );
}
