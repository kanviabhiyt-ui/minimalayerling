import type { SVGProps } from "react";
import { EyeOff } from "lucide-react";

type IconProps = SVGProps<SVGSVGElement>;

export function ToolbarShapeAddIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" {...props}>
      <path d="M2 6 11 1l9 5-9 5Z" />
      <path d="M1.5 7.4 10.3 12.3v10l-8.8-5Z" opacity=".75" />
      <path d="M11.7 12.3 20.5 7.4V12a6.4 6.4 0 0 0-8 8.8l-.8.5Z" opacity=".5" />
      <path fillRule="evenodd" d="M18.5 13a5 5 0 1 1 0 10 5 5 0 1 1 0-10Zm-.8 1.8v2.4h-2.4v1.6h2.4v2.4h1.6v-2.4h2.4v-1.6h-2.4v-2.4Z" />
    </svg>
  );
}

export function ToolbarHideSelectedIcon(props: IconProps) {
  return <EyeOff aria-hidden="true" {...props} />;
}

export function ToolbarCaretDownIcon(props: IconProps) {
  return (
    <svg className="toolbar-vector-art-icon" viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <path d="m16 19 8 9 8-9z" fill="currentColor" />
    </svg>
  );
}

export function ToolbarIntersectionIcon(props: IconProps) {
  return (
    <svg className="toolbar-vector-art-icon" viewBox="0 0 48 48" aria-hidden="true" {...props}>
      <circle cx="19" cy="24" r="13" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="29" cy="24" r="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeDasharray="4 3" />
      <path d="M24 11.99A13 13 0 0 1 24 36.01A13 13 0 0 1 24 11.99Z" fill="currentColor" opacity="0.82" />
    </svg>
  );
}

export function ToolbarAlignIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" {...props}>
      <path d="M2 2h1.8v20H2zM6 4h15v4H6zM6 10h10v4H6zM6 16h13v4H6z" />
    </svg>
  );
}

// The drawn PNG set gave way to vectors so tool icons can take their group colour.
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
  ToolbarDeleteFaceIcon,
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
  ToolbarHolePatternIcon,
  ToolbarFaceToolIcon,
  ToolbarConstructionLineIcon,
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
