export type CategoryIconName = "home" | "all" | "cards" | "stationery" | "marketing" | "packaging" | "labels" | "apparel" | "gifts" | "photo" | "documents" | "signage" | "bulk";

/* Two-tone line icons for the category row: `.ci-fill` is the tinted part, drawn under the outline. */
const PATHS: Record<CategoryIconName, React.ReactNode> = {
  home: (<><path className="ci-fill" d="M8 14h16v13H8z" /><path d="M4 15 16 5l12 10" /><path d="M7 13v14h18V13" /><path d="M13 27v-8h6v8" /></>),
  all: (<><rect className="ci-fill" x="5" y="5" width="9" height="9" rx="2" /><rect className="ci-fill" x="18" y="18" width="9" height="9" rx="2" /><rect x="5" y="5" width="9" height="9" rx="2" /><rect x="18" y="5" width="9" height="9" rx="2" /><rect x="5" y="18" width="9" height="9" rx="2" /><rect x="18" y="18" width="9" height="9" rx="2" /></>),
  cards: (<><rect className="ci-fill" x="3" y="12" width="21" height="14" rx="2" /><path d="M8 12V8a2 2 0 0 1 2-2h17a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3" /><rect x="3" y="12" width="21" height="14" rx="2" /><path d="M7 17h7M7 21h4" /></>),
  stationery: (<><path className="ci-fill" d="M6 4h13v24H6z" /><path d="M8 4h11v24H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /><path d="M10 10h5M10 14h5" /><path d="m23 24 1.5 4 1.5-4V7a1.5 1.5 0 0 0-3 0v17ZM23 10h3" /></>),
  marketing: (<><path className="ci-fill" d="M12 11 24 6v18l-12-5z" /><path d="M24 6v18l-12-5H7a4 4 0 0 1 0-8h5l12-5Z" /><path d="M9 19l2 8h4l-2.5-7.5M28 13v4" /></>),
  packaging: (<><path className="ci-fill" d="M4 11h24v5H4z" /><path d="M6 11h20v16H6z" /><path d="m6 11 3-6h14l3 6M16 5v6M12 16h8" /></>),
  labels: (<><path className="ci-fill" d="M5 5h11l5 5-11 11-5-5z" /><path d="M5 5h11l11 11a2 2 0 0 1 0 3l-8 8a2 2 0 0 1-3 0L5 16V5Z" /><circle cx="11" cy="11" r="2" /></>),
  apparel: (<><path className="ci-fill" d="M10 14h12v13H10z" /><path d="m12 5-8 4 3 7 3-1.5V27h12V14.5l3 1.5 3-7-8-4a4 4 0 0 1-8 0Z" /></>),
  gifts: (<><path className="ci-fill" d="M4 11h24v5H4z" /><path d="M4 11h24v5H4zM6 16h20v11H6zM16 11v16" /><path d="M16 11c-2-6-8-7-8-3 0 2 3 3 8 3Zm0 0c2-6 8-7 8-3 0 2-3 3-8 3Z" /></>),
  photo: (<><path className="ci-fill" d="m6 24 7-8 5 5 3-3 5 6z" /><rect x="4" y="5" width="24" height="22" rx="2" /><circle cx="21" cy="11.5" r="2" /><path d="m5 25 8-9 5 5 3-3 6 6.5" /></>),
  documents: (<><path className="ci-fill" d="M6 22h20v6H6z" /><path d="M26 22H9a3 3 0 0 0 0 6h17V4H9a3 3 0 0 0-3 3v18" /><path d="M12 10h8M12 14h8" /></>),
  signage: (<><rect className="ci-fill" x="4" y="5" width="24" height="7" /><rect x="4" y="5" width="24" height="14" rx="2" /><path d="M9 10h14M9 14h8M11 19v9M21 19v9" /></>),
  bulk: (<><rect className="ci-fill" x="10" y="5" width="12" height="10" rx="1" /><rect x="10" y="5" width="12" height="10" rx="1" /><rect x="3" y="17" width="12" height="10" rx="1" /><rect x="17" y="17" width="12" height="10" rx="1" /><path d="M16 5v4M9 17v4M23 17v4" /></>),
};

export function CategoryIcon({ name }: { name: CategoryIconName }) {
  return (
    <svg className="cat-icon" width={34} height={34} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
