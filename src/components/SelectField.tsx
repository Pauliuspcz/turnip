type Props = {
  value: string | null;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
};

export default function SelectField({
  value,
  options,
  placeholder,
  onChange,
}: Props) {
  return (
    <select
      required
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
