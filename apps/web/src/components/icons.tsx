import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function UtilityIcon({ className, children, ...props }: IconProps) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={["toolbar-vector-art-icon", className].filter(Boolean).join(" ")} {...props}>{children}</svg>;
}

export function ToolbarShapeAddIcon(props: IconProps) {
  return <UtilityIcon {...props}>
    <path d="M22 6 38 15 22 24 6 15Z" fill="currentColor" opacity="0.08" stroke="none" />
    <path d="M6 15 22 6 38 15v13M6 15v19l16 9 7-4M6 15l16 9 16-9M22 24v19" />
    <path d="M36 31v12M30 37h12" />
  </UtilityIcon>;
}

export function ToolbarHideSelectedIcon(props: IconProps) {
  return <UtilityIcon {...props}>
    <path d="M7 7 41 41M19 12a20 20 0 0 1 5-1c12 0 19 13 19 13a36 36 0 0 1-7 8M29 36a20 20 0 0 1-5 1C12 37 5 24 5 24a36 36 0 0 1 7-8" />
    <path d="M20 19a7 7 0 0 0 9 10M24 17a7 7 0 0 1 7 7" />
  </UtilityIcon>;
}

export function ToolbarCaretDownIcon(props: IconProps) {
  return <UtilityIcon {...props}><path d="m16 20 8 8 8-8" /></UtilityIcon>;
}

export function ToolbarIntersectionIcon(props: IconProps) {
  return <UtilityIcon {...props}>
    <circle cx="19" cy="24" r="13" />
    <circle cx="29" cy="24" r="13" strokeDasharray="4 3" />
    <path d="M24 11.99A13 13 0 0 1 24 36.01A13 13 0 0 1 24 11.99Z" fill="currentColor" opacity="0.25" stroke="none" />
  </UtilityIcon>;
}

export function ToolbarAlignIcon(props: IconProps) {
  return <UtilityIcon {...props}>
    <path d="M9 5v38" />
    <rect x="15" y="9" width="25" height="11" rx="2" fill="currentColor" opacity="0.25" stroke="none" />
    <rect x="15" y="27" width="16" height="11" rx="2" fill="currentColor" opacity="0.08" stroke="none" />
    <path d="M15 9h25v11H15ZM15 27h16v11H15Z" />
  </UtilityIcon>;
}

// Shared CAD tool artwork.
export {
  SketchBoltCircleIcon,
  SketchEllipseIcon,
  SketchHalfCircleIcon,
  SketchPieSliceIcon,
  ToolbarCenterOnWorkplaneIcon,
  ToolbarChamferIcon,
  ToolbarCopyIcon,
  ToolbarDropToWorkplaneIcon,
  ToolbarDuplicateIcon,
  ToolbarExportIcon,
  ToolbarFilletIcon,
  ToolbarHistoryIcon,
  ToolbarHollowIcon,
  ToolbarSimplifyIcon,
  ToolbarBundleIcon,
  ToolbarGroupIcon,
  ToolbarGuideIcon,
  ToolbarHomeIcon,
  ToolbarImportIcon,
  ToolbarKeyboardIcon,
  ToolbarMirrorIcon,
  ToolbarRotationPivotIcon,
  ToolbarPatternIcon,
  ToolbarLayFlatIcon,
  ToolbarMateFacesIcon,
  ToolbarNoteIcon,
  ToolbarSplitIcon,
  ToolbarPasteIcon,
  ToolbarRedoIcon,
  ToolbarSettingsIcon,
  ToolbarSnapGridIcon,
  ToolbarTrashIcon,
  ToolbarUndoIcon,
  ToolbarUngroupIcon,
  ToolbarVectorExportIcon,
  ToolbarWorkplaneIcon,
} from "@/components/toolbarIcons";
