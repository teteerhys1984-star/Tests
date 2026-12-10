import { useCallback } from "react";

function pathHash(path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return `#/${clean}`;
}

export function useRouter() {
  const push = useCallback((path: string) => { window.location.hash = pathHash(path); }, []);
  const replace = useCallback((path: string) => {
    const hash = pathHash(path);
    if (window.location.hash === hash) return;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${hash}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);
  return { push, replace };
}

export function currentRoute(): string {
  return (window.location.hash.replace(/^#\/?/, "").split("?")[0] || "").replace(/\/$/, "");
}
