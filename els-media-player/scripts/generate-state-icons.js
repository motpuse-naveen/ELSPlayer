/**
 * Regenerates activeIcons.js and disabledIcons.js from src/ui/*.svg sources.
 * Inlines <style> rules onto elements so cls-* classes do not leak globally in HTML.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uiDir = path.resolve(__dirname, "../src/ui");

function parseStyleRules(styleContent) {
  const rules = {};
  const re = /\.([\w-]+)\s*\{([^}]+)\}/g;
  let match;
  while ((match = re.exec(styleContent)) !== null) {
    const props = {};
    match[2].split(";").forEach((decl) => {
      const colon = decl.indexOf(":");
      if (colon === -1) return;
      const key = decl.slice(0, colon).trim();
      const value = decl.slice(colon + 1).trim();
      if (key && value) props[key] = value;
    });
    rules[match[1]] = props;
  }
  return rules;
}

function cssPropsToSvgAttrs(props) {
  return Object.entries(props)
    .map(([key, value]) => {
      const attrName = key;
      let attrValue = value;
      if (key === "stroke-width") {
        attrValue = value.replace(/px$/, "");
      }
      return `${attrName}="${attrValue}"`;
    })
    .join(" ");
}

function inlineSvgStyles(svgContent) {
  const styleMatch = svgContent.match(/<style>([\s\S]*?)<\/style>/);
  if (!styleMatch) return svgContent;

  const rules = parseStyleRules(styleMatch[1]);
  let result = svgContent.replace(/<defs>[\s\S]*?<\/defs>\s*/i, "");

  for (const [cls, props] of Object.entries(rules)) {
    const attrs = cssPropsToSvgAttrs(props);
    result = result.replaceAll(`class="${cls}"`, attrs);
  }

  return result;
}

function prepareInlineSvg(content, stateClass) {
  return inlineSvgStyles(content)
    .replace(/<\?xml[^?]*\?\>\s*/i, "")
    .replace(/<svg\b/, `<svg class="els-icon ${stateClass}"`)
    .replace(/\sid="Layer_2"/, "")
    .replace(/\sdata-name="Layer 2"/, "")
    .trim();
}

const activeMap = [
  ["Act_CC.svg", "ccActive"],
  ["Act_AD.svg", "adActive"],
  ["Act_setting.svg", "settingsActive"],
  ["Act_transcript.svg", "transcriptActive"],
];

const disabledMap = [
  ["disabled_CC.svg", "ccDisabled"],
  ["disabled_AD.svg", "adDisabled"],
  ["disabled_transcript.svg", "transcriptDisabled"],
];

const activeEntries = {};
for (const [file, key] of activeMap) {
  const raw = fs.readFileSync(path.join(uiDir, file), "utf8");
  activeEntries[key] = prepareInlineSvg(raw, "els-icon-active");
}

const disabledEntries = {};
for (const [file, key] of disabledMap) {
  const raw = fs.readFileSync(path.join(uiDir, file), "utf8");
  disabledEntries[key] = prepareInlineSvg(raw, "els-icon-disabled");
}

fs.writeFileSync(
  path.join(uiDir, "activeIcons.js"),
  "// Generated from src/ui/Act_*.svg — run: npm run generate:icons\nexport const ActiveIcons = " +
    JSON.stringify(activeEntries, null, 2) +
    ";\n"
);

fs.writeFileSync(
  path.join(uiDir, "disabledIcons.js"),
  "// Generated from src/ui/disabled_*.svg — run: npm run generate:icons\nexport const DisabledIcons = " +
    JSON.stringify(disabledEntries, null, 2) +
    ";\n"
);

console.log("Generated activeIcons.js and disabledIcons.js");
console.log(
  "Sample disabled frame attrs:",
  disabledEntries.adDisabled.includes('fill="#838383"') ? "ok" : "missing fill"
);
console.log(
  "No embedded styles:",
  !disabledEntries.adDisabled.includes("<style>") &&
    !activeEntries.adActive.includes("<style>")
);
