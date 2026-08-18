import { Icons } from "./icons.js";

export function normalizeSvgMarkup(markup) {
  if (typeof markup !== "string") return markup;
  return markup.replace(
    /<svg\b(?![^>]*\bxmlns=)/i,
    '<svg xmlns="http://www.w3.org/2000/svg"'
  );
}

export function ensureSvgXmlns(root) {
  if (!root) return;
  root.querySelectorAll("svg").forEach((svg) => {
    if (!svg.hasAttribute("xmlns")) {
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    }
    if (!svg.hasAttribute("aria-hidden")) {
      svg.setAttribute("aria-hidden", "true");
    }
  });
}

/** True when a control is native-disabled or marked aria-disabled. */
export function isControlDisabled(element) {
  return (
    !element ||
    element.disabled ||
    element.getAttribute("aria-disabled") === "true"
  );
}
export function setButtonIcon(element, iconKey) {
  if (!element || !Icons[iconKey]) return;
  element.innerHTML = normalizeSvgMarkup(Icons[iconKey]);
  ensureSvgXmlns(element);
}

/**
 * Swap between normal and active SVG variants for toggle toolbar buttons.
 * Pair keys follow `<name>`, `<name>Active`, `<name>Disabled` in icons.js.
 */
export function setToggleButtonIcon(element, normalKey, activeKey, isActive) {
  if (isControlDisabled(element)) return;
  element.classList.toggle("active", !!isActive);
  setButtonIcon(element, isActive ? activeKey : normalKey);
}

export const ToolbarIconPairs = {
  cc: { normal: "cc", active: "ccActive", disabled: "ccDisabled" },
  ad: { normal: "ad", active: "adActive", disabled: "adDisabled" },
  transcript: {
    normal: "transcript",
    active: "transcriptActive",
    disabled: "transcriptDisabled",
  },
  settings: { normal: "settings", active: "settingsActive" },
};

export function setToolbarToggleIcon(element, pairName, isActive) {
  const pair = ToolbarIconPairs[pairName];
  if (!pair || isControlDisabled(element)) return;
  setToggleButtonIcon(element, pair.normal, pair.active, isActive);
}

/** Apply the unavailable/disabled artwork for CC, AD, and Transcript. */
export function setToolbarDisabledIcon(element, pairName) {
  const pair = ToolbarIconPairs[pairName];
  if (!element || !pair?.disabled) return;
  element.classList.remove("active");
  setButtonIcon(element, pair.disabled);
}
