type Props = {
  value: string | null;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
  className?: string;
};

export default function SelectField({
  value,
  options,
  placeholder,
  onChange,
  className,
}: Props) {
  return (
    <select
      required
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className={className}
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
