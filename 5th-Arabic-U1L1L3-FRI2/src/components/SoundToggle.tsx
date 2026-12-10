"use client";

import { VolumeOffIcon, VolumeOnIcon } from "@/components/Icons";
import { isSoundMuted, setSoundMuted } from "@/lib/sound";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function SoundToggle() {
  const muted = useSyncExternalStore(
    subscribe,
    () => isSoundMuted(),
    () => false
  );

  const handleToggle = () => {
    setSoundMuted(!muted);
    listeners.forEach((fn) => fn());
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E4D9] bg-white px-3 py-1.5 text-xs font-medium text-[#28352F] transition-colors hover:border-[#759B82] hover:bg-[#F0EFE7] cursor-pointer"
      aria-label={muted ? "تفعيل الصوت" : "كتم الصوت"}
      aria-pressed={muted}
      title={muted ? "تفعيل الصوت" : "كتم الصوت"}
    >
      {muted ? (
        <>
          <VolumeOffIcon className="h-4 w-4 text-[#778078]" />
          <span className="hidden sm:inline text-[#778078]">الصوت مكتوم</span>
        </>
      ) : (
        <>
          <VolumeOnIcon className="h-4 w-4 text-[#315C50]" />
          <span className="hidden sm:inline">الصوت مفعّل</span>
        </>
      )}
    </button>
  );
}
