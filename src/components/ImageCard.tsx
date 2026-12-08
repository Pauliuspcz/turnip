import { imageUrl } from "../api/incidents.js";

type Props = {
  name: string;
  onRemove?: () => void;
};

export default function ImageCard({ name, onRemove }: Props) {
  return (
    <div className="mb-4 flex items-center gap-4 rounded-xl border border-neutral-300 p-3">
      <img
        src={imageUrl(name)}
        alt=""
        className="h-16 w-16 rounded-lg bg-blue-100 object-cover"
      />
      <div className="flex-1">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-neutral-600">Eksempelbilde</p>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="cursor-pointer px-2 text-[#263e30] hover:underline"
        >
          Fjern
        </button>
      )}
    </div>
  );
}
