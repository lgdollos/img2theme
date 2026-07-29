import { type Palette } from './colors';

declare global {
  interface Window {
    JSZip: any;
  }
}

export function generateVSCodeTheme(palette: Palette, name: string = 'img2theme') {
  const isDark = palette.mode === 'dark';
  const themeId = name.toLowerCase().replace(/\s+/g, '-');

  return {
    "name": name,
    "type": palette.mode,
    "colors": {
      // Base colors
      "focusBorder": palette.accent + "80",
      "foreground": palette.text,
      "widget.shadow": "#00000040",
      "selection.background": palette.accent + "40",
      "descriptionForeground": palette.text + "80",
      "errorForeground": "#f14c4c",

      // Editor
      "editor.background": palette.background,
      "editor.foreground": palette.text,
      "editorWidget.background": palette.background,
      "editorGutter.background": palette.background,
      "editorLineNumber.foreground": palette.muted + "40",
      "editorLineNumber.activeForeground": palette.accent,
      "editorCursor.foreground": palette.accent,
      "editor.selectionBackground": palette.accent + "40",
      "editor.inactiveSelectionBackground": palette.accent + "20",
      "editor.selectionHighlightBackground": palette.accent + "30",
      "editor.wordHighlightBackground": palette.accent + "30",
      "editor.wordHighlightStrongBackground": palette.accent + "50",
      "editor.findMatchBackground": palette.accent + "60",
      "editor.findMatchHighlightBackground": palette.accent + "40",
      "editorBracketMatch.background": palette.accent + "30",
      "editorBracketMatch.border": palette.accent,
      "editorIndentGuide.background": palette.text + "20",
      "editorIndentGuide.activeBackground": palette.accent + "50",

      // Buttons
      "button.background": palette.accent,
      "button.foreground": isDark ? "#ffffff" : "#000000",
      "button.hoverBackground": palette.accent + "e6",

      // Inputs
      "input.background": palette.background,
      "input.foreground": palette.text,
      "input.border": palette.accent + "60",
      "input.placeholderForeground": palette.text + "60",

      // Sidebar
      "sideBar.background": palette.background,
      "sideBar.foreground": palette.text,
      "sideBar.border": isDark ? "#ffffff20" : "#00000020",
      "sideBarSectionHeader.background": palette.background,
      "sideBarSectionHeader.foreground": palette.text,
      "sideBarSectionHeader.border": isDark ? "#ffffff20" : "#00000020",
      "sideBarTitle.foreground": palette.accent,

      // Activity Bar
      "activityBar.background": palette.background,
      "activityBar.foreground": palette.accent,
      "activityBar.inactiveForeground": palette.text + "60",
      "activityBar.border": isDark ? "#ffffff20" : "#00000020",
      "activityBarBadge.background": palette.accent,
      "activityBarBadge.foreground": isDark ? "#ffffff" : "#000000",

      // List and Trees
      "list.activeSelectionBackground": palette.accent + "40",
      "list.activeSelectionForeground": isDark ? "#ffffff" : "#000000",
      "list.hoverBackground": palette.accent + "20",
      "list.inactiveSelectionBackground": palette.accent + "30",
      "list.highlightForeground": palette.accent,

      // Tabs
      "editorGroupHeader.tabsBackground": palette.background,
      "editorGroupHeader.tabsBorder": palette.accent + "40",
      "tab.activeBackground": palette.background,
      "tab.activeForeground": palette.accent,
      "tab.inactiveBackground": palette.background,
      "tab.inactiveForeground": palette.text + "80",
      "tab.border": isDark ? "#ffffff15" : "#00000015",
      "tab.activeBorder": palette.accent,
      "tab.activeBorderTop": palette.accent,

      // Status Bar
      "statusBar.background": isDark ? palette.background : palette.accent,
      "statusBar.foreground": isDark ? palette.accent : (isDark ? "#ffffff" : "#000000"),
      "statusBar.noFolderBackground": isDark ? palette.background : palette.accent,
      "statusBar.debuggingBackground": palette.vibrant,
      "statusBar.border": isDark ? palette.accent + "30" : palette.border,

      // Title Bar
      "titleBar.activeBackground": isDark ? palette.background : palette.accent,
      "titleBar.activeForeground": isDark ? palette.accent : (isDark ? "#ffffff" : "#000000"),
      "titleBar.inactiveBackground": palette.background,
      "titleBar.inactiveForeground": palette.text + "80",
      "titleBar.border": isDark ? palette.accent + "30" : palette.border,

      // Panel
      "panel.background": palette.background,
      "panel.border": palette.border + "40",
      "panelTitle.activeBorder": palette.accent,
      "panelTitle.activeForeground": palette.text,
      "panelTitle.inactiveForeground": palette.text + "80",

      // Terminal
      "terminal.background": palette.background,
      "terminal.foreground": palette.text,
      "terminal.ansiBlack": isDark ? "#000000" : "#000000",
      "terminal.ansiRed": "#cd3131",
      "terminal.ansiGreen": "#0dbc79",
      "terminal.ansiYellow": "#e5e510",
      "terminal.ansiBlue": "#2472c8",
      "terminal.ansiMagenta": "#bc3fbc",
      "terminal.ansiCyan": "#11a8cd",
      "terminal.ansiWhite": isDark ? "#e5e5e5" : "#e5e5e5",

      // Git
      "gitDecoration.addedResourceForeground": "#81b88b",
      "gitDecoration.modifiedResourceForeground": "#e2c08d",
      "gitDecoration.deletedResourceForeground": "#c74e39",
      "gitDecoration.untrackedResourceForeground": "#73c991",
      "gitDecoration.ignoredResourceForeground": palette.text + "40",
      "gitDecoration.conflictingResourceForeground": "#e4676b",
      "activityBar.activeBorder": palette.accent,
    },
    "tokenColors": [
      {
        "scope": ["comment", "punctuation.definition.comment"],
        "settings": { "foreground": palette.muted }
      },
      {
        "scope": ["variable", "string constant.other.placeholder"],
        "settings": { "foreground": palette.text }
      },
      {
        "scope": ["constant.numeric", "constant.language", "support.constant", "constant.character", "constant.other"],
        "settings": { "foreground": palette.sidebar }
      },
      {
        "scope": ["invalid", "invalid.illegal"],
        "settings": { "foreground": "#f14c4c" }
      },
      {
        "scope": ["keyword", "storage.type", "storage.modifier", "variable.language"],
        "settings": { "foreground": palette.accent }
      },
      {
        "scope": ["keyword.operator", "punctuation", "meta.tag", "punctuation.definition.tag", "punctuation.separator", "punctuation.terminator", "punctuation.section", "punctuation.accessor", "punctuation.definition.list.begin.markdown"],
        "settings": { "foreground": palette.text }
      },
      {
        "scope": ["entity.name.tag", "declaration.tag"],
        "settings": { "foreground": palette.accent }
      },
      {
        "scope": ["entity.name.function", "support.function", "variable.function"],
        "settings": { "foreground": palette.vibrant }
      },
      {
        "scope": ["string", "punctuation.definition.string", "string punctuation.section.embedded source"],
        "settings": { "foreground": palette.sidebar }
      },
      {
        "scope": ["entity.name.type", "entity.name.class", "support.type", "support.class"],
        "settings": { "foreground": palette.vibrant }
      },
      {
        "scope": ["variable.parameter", "variable.other.readwrite", "meta.block variable.other"],
        "settings": { "foreground": palette.text }
      },
      {
        "scope": ["entity.other.attribute-name"],
        "settings": { "foreground": palette.vibrant }
      },
      {
        "scope": ["markup.heading"],
        "settings": { "foreground": palette.accent }
      },
      {
        "scope": ["markup.bold"],
        "settings": {}
      },
      {
        "scope": ["markup.italic"],
        "settings": {}
      }
    ]
  };
}

export async function exportExtension(lightPalette: Palette, darkPalette: Palette, themeName: string = 'img2theme') {
  if (!window.JSZip) {
    throw new Error('JSZip not loaded');
  }

  const words = themeName.trim().split(/\s+/).filter(word => word.length > 0);
  const titleName = words.map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
  const pascalName = words.map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join('');
  const packageId = `${pascalName.toLowerCase()}-theme`;

  const zipName = `${pascalName}-theme.zip`;
  const folderName = `${pascalName}-theme`;

  const zip = new window.JSZip();
  const root = zip.folder(folderName);

  const lightThemeFileName = `theme-light.json`;
  const darkThemeFileName = `theme-dark.json`;

  const lightThemeContent = generateVSCodeTheme(lightPalette, `${titleName} Light`);
  const darkThemeContent = generateVSCodeTheme(darkPalette, `${titleName} Dark`);

  // package.json
  const packageJson = {
    "name": packageId,
    "displayName": titleName,
    "description": `Custom theme bundle generated from an image by img2theme`,
    "version": "0.0.1",
    "publisher": "img2theme",
    "engines": {
      "vscode": "^1.50.0"
    },
    "categories": [
      "Themes"
    ],
    "contributes": {
      "themes": [
        {
          "label": `${titleName} Light`,
          "uiTheme": "vs",
          "path": `themes/${lightThemeFileName}`
        },
        {
          "label": `${titleName} Dark`,
          "uiTheme": "vs-dark",
          "path": `themes/${darkThemeFileName}`
        }
      ]
    }
  };

  root.file("package.json", JSON.stringify(packageJson, null, 2));
  const themesFolder = root.folder("themes");
  themesFolder.file(lightThemeFileName, JSON.stringify(lightThemeContent, null, 2));
  themesFolder.file(darkThemeFileName, JSON.stringify(darkThemeContent, null, 2));

  const content = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(content);

  const a = document.createElement('a');
  a.href = url;
  a.download = zipName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadTheme(theme: object, filename: string = 'img2theme.json') {
  const blob = new Blob([JSON.stringify(theme, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
