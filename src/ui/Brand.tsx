import { Icon } from "./Icon.tsx";

/** The Sitewear mark: the same hanger-and-window as the toolbar icon, themed to the interface. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg
      class="logo"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      stroke-width="2.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M12.9 6a3.1 3.1 0 1 1 3.1 3.1V12" />
      <path d="M3.6 18 16 12l12.4 6" />
      <rect x="6" y="16.2" width="20" height="14" rx="2.6" style={{ fill: "var(--logo-fill)" }} />
      <path d="M6 21.4h20" />
    </svg>
  );
}

/** Top bar of every Sitewear surface. Pass `library` to show the button that opens the looks library. */
export function BrandBar({ library = false }: { library?: boolean }) {
  const openLibrary = () => {
    browser.runtime.openOptionsPage();
    window.close(); // popup closes; harmless no-op in the sidebar and library page
  };
  return (
    <div class="brandbar">
      <Logo />
      <span class="wordmark">Sitewear</span>
      <span class="spacer" />
      {library && (
        <button
          class="btn btn-ghost btn-icon"
          aria-label="All looks, import and export"
          title="All looks, import and export"
          onClick={openLibrary}
        >
          <Icon name="library" />
        </button>
      )}
    </div>
  );
}
