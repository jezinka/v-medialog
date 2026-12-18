"use client";
import Image from "next/image";

export interface PickerOption {
  key: string;
  label: string;
  sub?: string;
  img?: string | null;
}

/** "Pick the right one" list shown when a title search found several matches. */
export default function CandidatePicker({ options, onPick, onCancel }: {
  options: PickerOption[];
  onPick: (key: string) => void;
  onCancel: () => void;
}) {
  return (
    <div className="mt-2 border border-gray-200 rounded-lg p-2 space-y-1">
      <p className="text-[11px] text-gray-500 px-1">Wybierz właściwy tytuł:</p>
      <ul className="max-h-64 overflow-y-auto space-y-1">
        {options.map((o) => (
          <li key={o.key}>
            <button
              type="button"
              onClick={() => onPick(o.key)}
              className="w-full flex items-center gap-2 px-2 py-1 rounded-md text-left text-xs hover:bg-gray-100"
            >
              {o.img
                ? <Image unoptimized src={o.img} alt="" width={24} height={34} className="w-6 h-[34px] object-cover rounded shrink-0" />
                : <span className="w-6 h-[34px] bg-gray-100 rounded shrink-0" />}
              <span className="min-w-0">
                <span className="block font-medium text-gray-900 truncate">{o.label}</span>
                {o.sub && <span className="block text-gray-500 truncate">{o.sub}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onCancel} className="text-xs text-gray-400 hover:text-gray-600 px-1">Anuluj</button>
    </div>
  );
}
