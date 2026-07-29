import { converter, parse, formatHex } from 'culori';
import { type ExtendedPalette, toLegacyPalette } from './colors_improved';
import { getOverlayColor } from './theme-conversion';

const toOklch = converter('oklch');

/**
 * Expanded token mapping for 30+ syntax categories
 * Maps token scopes to palette color roles
 */
const TOKEN_MAPPING: Record<string, keyof ExtendedPalette> = {
  // Comments
  'comment': 'fg_muted',
  'comment.block': 'fg_muted',
  'comment.line': 'fg_muted',
  'comment.block.documentation': 'fg_muted',
  'punctuation.definition.comment': 'fg_muted',

  // Keywords & Storage
  'keyword': 'accent_6',
  'keyword.control': 'accent_6',
  'keyword.control.conditional': 'accent_6',
  'keyword.control.loop': 'accent_6',
  'keyword.operator': 'accent_6',
  'keyword.other': 'accent_6',
  'storage.type': 'accent_6',
  'storage.modifier': 'accent_6',
  'storage.type.function': 'accent_6',
  'storage.type.class': 'accent_6',
  'variable.language': 'accent_6',

  // Strings
  'string': 'accent_2',
  'string.quoted': 'accent_2',
  'string.quoted.single': 'accent_2',
  'string.quoted.double': 'accent_2',
  'string.quoted.triple': 'accent_2',
  'string.template': 'accent_2',
  'string.interpolated': 'accent_2',
  'string.unquoted': 'accent_2',
  'punctuation.definition.string': 'accent_2',
  'string punctuation.section.embedded source': 'accent_2',

  // Constants & Numbers
  'constant.numeric': 'accent_5',
  'constant': 'accent_5',
  'constant.language': 'accent_5',
  'constant.character': 'accent_5',
  'constant.other': 'accent_5',
  'constant.color': 'accent_5',
  'support.constant': 'accent_5',

  // Variables
  'variable': 'accent_5',
  'variable.other': 'accent_5',
  'variable.other.readwrite': 'accent_5',
  'variable.parameter': 'accent_4',
  'variable.other.object': 'accent_5',
  'variable.other.property': 'accent_4',
  'meta.block variable.other': 'accent_5',

  // Functions
  'entity.name.function': 'accent_1',
  'support.function': 'accent_1',
  'variable.function': 'accent_1',
  'entity.name.function.constructor': 'accent_1',
  'support.function.any-method': 'accent_1',
  'support.function.magic': 'accent_1',
  'entity.name.function.member': 'accent_1',

  // Classes & Types
  'entity.name.type': 'accent_3',
  'entity.name.class': 'accent_3',
  'support.type': 'accent_3',
  'support.class': 'accent_3',
  'entity.name.type.namespace': 'accent_3',
  'entity.name.type.module': 'accent_3',
  'entity.name.interface': 'accent_3',

  // Tags & Attributes
  'entity.name.tag': 'accent_6',
  'entity.name.tag.html': 'accent_6',
  'entity.name.tag.xml': 'accent_6',
  'entity.other.attribute-name': 'accent_6',
  'entity.other.attribute-name.html': 'accent_6',
  'entity.other.attribute-name.xml': 'accent_6',
  'entity.other.attribute-name.scss': 'accent_6',
  'entity.other.attribute-name.less': 'accent_6',
  'entity.other.attribute-name.stylus': 'accent_6',

  // Properties
  'variable.property': 'accent_4',
  'support.variable.property': 'accent_4',
  'meta.property-name': 'accent_4',

  // Punctuation & Operators
  'punctuation': 'fg_secondary',
  'punctuation.accessor': 'fg_secondary',
  'punctuation.separator': 'fg_secondary',
  'punctuation.terminator': 'fg_secondary',
  'punctuation.section': 'fg_secondary',
  'punctuation.definition.list.begin.markdown': 'fg_secondary',
  'keyword.operator.assignment': 'fg_secondary',
  'keyword.operator.arithmetic': 'fg_secondary',
  'keyword.operator.logical': 'fg_secondary',
  'keyword.operator.comparison': 'fg_secondary',

  // Meta Tags
  'meta.tag': 'accent_6',
  'meta.tag.inline': 'accent_6',
  'meta.tag.structure': 'accent_6',
  'declaration.tag': 'accent_6',

  // Doctype
  'meta.tag.sgml.doctype': 'accent_5',
  'constant.language.sgml': 'accent_5',

  // Regex
  'string.regexp': 'accent_5',
  'string.regexp.keyword': 'accent_5',
  'keyword.control.regexp': 'accent_5',
  'constant.other.character-class.regexp': 'accent_5',
  'punctuation.definition.group.regexp': 'accent_5',

  // JSON
  'support.dictionary.json': 'accent_6',
  'support.array.json': 'accent_6',
  'punctuation.separator.key-value.json': 'accent_6',

  // YAML
  'punctuation.definition.entry.yaml': 'accent_6',
  'punctuation.separator.key-value.yaml': 'accent_6',

  // Markdown
  'markup.heading': 'accent_1',
  'markup.heading.setext': 'accent_1',
  'markup.bold': 'accent_4',
  'markup.italic': 'accent_5',
  'markup.underline': 'accent_5',
  'markup.link': 'accent_6',
  'markup.link.url': 'accent_6',
  'markup.link.text': 'accent_6',
  'markup.list': 'accent_1',
  'markup.list.unnumbered': 'accent_1',
  'markup.list.numbered': 'accent_1',
  'markup.quote': 'accent_2',
  'markup.raw': 'accent_2',
  'markup.code': 'accent_2',
  'markup.inline.code': 'accent_2',
  'markup.inline.code.string': 'accent_2',
  'markup.deleted': 'accent_1',
  'markup.inserted': 'accent_3',
  'markup.changed': 'accent_2',

  // TypeScript
  'type': 'accent_3',
  'type.primitive': 'accent_3',
  'type.user-defined': 'accent_3',
  'type.annotation': 'accent_4',

  // JSX
  'entity.name.tag.js': 'accent_6',
  'entity.name.tag.jsx': 'accent_6',
  'entity.name.tag.tsx': 'accent_6',
  'support.class.component.js': 'accent_3',
  'support.class.component.jsx': 'accent_3',
  'support.class.component.tsx': 'accent_3',
  'punctuation.definition.tag.jsx': 'accent_6',
  'punctuation.definition.tag.tsx': 'accent_6',

  // PHP
  'support.php': 'accent_6',
  'support.constant.php': 'accent_3',
  'support.function.construct.php': 'accent_1',
  'variable.other.php': 'accent_5',

  // CSS
  'entity.other.attribute-name.class': 'accent_2',
  'entity.other.attribute-name.id': 'accent_2',
  'entity.other.attribute-name.pseudo-class': 'accent_6',
  'entity.other.attribute-name.pseudo-element': 'accent_6',
  'support.type.property-name': 'accent_6',
  'support.property-value': 'accent_2',
  'constant.other.color': 'accent_5',
  'constant.other.color.rgb-value': 'accent_5',
  'constant.other.color.hex-value': 'accent_5',

  // HTML
  'punctuation.definition.tag.begin.html': 'accent_6',
  'punctuation.definition.tag.end.html': 'accent_6',
  'meta.tag.any.html': 'accent_6',
  'meta.tag.block.any.html': 'accent_6',
  'meta.tag.inline.any.html': 'accent_6',
  'meta.tag.structure.any.html': 'accent_6',

  // Invalid/Error
  'invalid': 'accent_1',
  'invalid.illegal': 'accent_1',
  'invalid.deprecated': 'accent_2',
  'invalid.broken': 'accent_1',
  'error': 'accent_1',

  // Brackets
  'meta.brace': 'fg_secondary',
  'meta.bracket': 'fg_secondary',
  'meta.brace.square': 'fg_secondary',
  'meta.brace.round': 'fg_secondary',
  'punctuation.definition.brace': 'fg_secondary',
  'punctuation.definition.bracket': 'fg_secondary',
  'punctuation.definition.brace.square': 'fg_secondary',
  'punctuation.definition.brace.round': 'fg_secondary',

  // Git
  'gitDecoration.addedResourceForeground': 'accent_3',
  'gitDecoration.modifiedResourceForeground': 'accent_4',
  'gitDecoration.deletedResourceForeground': 'accent_1',
  'gitDecoration.untrackedResourceForeground': 'accent_3',
  'gitDecoration.ignoredResourceForeground': 'fg_muted',
  'gitDecoration.conflictingResourceForeground': 'accent_1',
};

/**
 * Generate VS Code theme with expanded token mapping and adaptive opacity
 */
export function generateVSCodeTheme_improved(
  palette: ExtendedPalette,
  name: string = 'img2theme'
) {
  const isDark = palette.mode === 'dark';
  const themeId = name.toLowerCase().replace(/\s+/g, '-');

  // Apply adaptive opacity scaling
  const overlay = (color: string, opacity: number) =>
    getOverlayColor(color, opacity, palette.mode);

  // Text color for buttons/elements
  const elementText = isDark ? '#ffffff' : '#000000';

  return {
    name: name,
    type: palette.mode,
    colors: {
      // Base colors
      'focusBorder': overlay(palette.accent_1, 0.5),
      'foreground': palette.fg_primary,
      'widget.shadow': overlay('#000000', 0.25),
      'selection.background': overlay(palette.accent_2, 0.25),
      'descriptionForeground': overlay(palette.fg_primary, 0.5),
      'errorForeground': '#f14c4c',

      // Editor
      'editor.background': palette.bg_primary,
      'editor.foreground': palette.fg_primary,
      'editorWidget.background': palette.bg_primary,
      'editorGutter.background': palette.bg_primary,
      'editorLineNumber.foreground': overlay(palette.fg_muted, 0.25),
      'editorLineNumber.activeForeground': palette.accent_2,
      'editorCursor.foreground': palette.accent_2,
      'editor.selectionBackground': overlay(palette.accent_2, 0.25),
      'editor.inactiveSelectionBackground': overlay(palette.accent_2, 0.12),
      'editor.selectionHighlightBackground': overlay(palette.accent_2, 0.18),
      'editor.wordHighlightBackground': overlay(palette.accent_2, 0.18),
      'editor.wordHighlightStrongBackground': overlay(palette.accent_2, 0.31),
      'editor.findMatchBackground': overlay(palette.accent_2, 0.37),
      'editor.findMatchHighlightBackground': overlay(palette.accent_2, 0.25),
      'editorBracketMatch.background': overlay(palette.accent_2, 0.18),
      'editorBracketMatch.border': palette.accent_2,
      'editorIndentGuide.background': overlay(palette.fg_primary, 0.12),
      'editorIndentGuide.activeBackground': overlay(palette.accent_2, 0.31),

      // Buttons
      'button.background': palette.accent_2,
      'button.foreground': elementText,
      'button.hoverBackground': overlay(palette.accent_2, 0.9),

      // Inputs
      'input.background': palette.bg_primary,
      'input.foreground': palette.fg_primary,
      'input.border': overlay(palette.accent_2, 0.37),
      'input.placeholderForeground': overlay(palette.fg_primary, 0.37),

      // Sidebar
      'sideBar.background': palette.bg_primary,
      'sideBar.foreground': palette.fg_primary,
      'sideBar.border': overlay(elementText, 0.12),
      'sideBarSectionHeader.background': palette.bg_primary,
      'sideBarSectionHeader.foreground': palette.fg_primary,
      'sideBarSectionHeader.border': overlay(elementText, 0.12),
      'sideBarTitle.foreground': palette.accent_2,

      // Activity Bar
      'activityBar.background': palette.bg_primary,
      'activityBar.foreground': palette.accent_2,
      'activityBar.inactiveForeground': overlay(palette.fg_primary, 0.37),
      'activityBar.border': overlay(elementText, 0.12),
      'activityBarBadge.background': palette.accent_2,
      'activityBarBadge.foreground': elementText,

      // List and Trees
      'list.activeSelectionBackground': overlay(palette.accent_2, 0.25),
      'list.activeSelectionForeground': elementText,
      'list.hoverBackground': overlay(palette.accent_2, 0.12),
      'list.inactiveSelectionBackground': overlay(palette.accent_2, 0.18),
      'list.highlightForeground': palette.accent_2,

      // Tabs
      'editorGroupHeader.tabsBackground': palette.bg_primary,
      'editorGroupHeader.tabsBorder': overlay(palette.accent_2, 0.25),
      'tab.activeBackground': palette.bg_primary,
      'tab.activeForeground': palette.accent_2,
      'tab.inactiveBackground': palette.bg_primary,
      'tab.inactiveForeground': overlay(palette.fg_primary, 0.5),
      'tab.border': overlay(elementText, 0.08),
      'tab.activeBorder': palette.accent_2,
      'tab.activeBorderTop': palette.accent_2,

      // Status Bar
      'statusBar.background': isDark ? palette.bg_primary : palette.accent_2,
      'statusBar.foreground': isDark ? palette.accent_2 : elementText,
      'statusBar.noFolderBackground': isDark ? palette.bg_primary : palette.accent_2,
      'statusBar.debuggingBackground': palette.accent_1,
      'statusBar.border': isDark ? overlay(palette.accent_2, 0.18) : palette.bg_tertiary,

      // Title Bar
      'titleBar.activeBackground': isDark ? palette.bg_primary : palette.accent_2,
      'titleBar.activeForeground': isDark ? palette.accent_2 : elementText,
      'titleBar.inactiveBackground': palette.bg_primary,
      'titleBar.inactiveForeground': overlay(palette.fg_primary, 0.5),
      'titleBar.border': isDark ? overlay(palette.accent_2, 0.18) : palette.bg_tertiary,

      // Panel
      'panel.background': palette.bg_primary,
      'panel.border': overlay(palette.bg_tertiary, 0.25),
      'panelTitle.activeBorder': palette.accent_2,
      'panelTitle.activeForeground': palette.fg_primary,
      'panelTitle.inactiveForeground': overlay(palette.fg_primary, 0.5),

      // Terminal - with theme-adjusted ANSI colors
      'terminal.background': palette.bg_primary,
      'terminal.foreground': palette.fg_primary,
      'terminal.ansiBlack': isDark ? '#000000' : '#282828',
      'terminal.ansiRed': adjustForTheme('#cd3131', palette.mode),
      'terminal.ansiGreen': adjustForTheme('#0dbc79', palette.mode),
      'terminal.ansiYellow': adjustForTheme('#e5e510', palette.mode),
      'terminal.ansiBlue': adjustForTheme('#2472c8', palette.mode),
      'terminal.ansiMagenta': adjustForTheme('#bc3fbc', palette.mode),
      'terminal.ansiCyan': adjustForTheme('#11a8cd', palette.mode),
      'terminal.ansiWhite': isDark ? '#e5e5e5' : '#ffffff',

      // Git
      'gitDecoration.addedResourceForeground': '#81b88b',
      'gitDecoration.modifiedResourceForeground': '#e2c08d',
      'gitDecoration.deletedResourceForeground': '#c74e39',
      'gitDecoration.untrackedResourceForeground': '#73c991',
      'gitDecoration.ignoredResourceForeground': overlay(palette.fg_primary, 0.25),
      'gitDecoration.conflictingResourceForeground': '#e4676b',
      'activityBar.activeBorder': palette.accent_2,
    },
    tokenColors: generateTokenColors(palette),
  };
}

function adjustForTheme(hex: string, theme: 'light' | 'dark'): string {
  if (theme !== 'light') return hex;
  const lch = toOklch(parse(hex)!);
  if (!lch) return hex;
  lch.l = Math.max(0.2, lch.l - 0.15);
  lch.c = Math.min(0.35, lch.c + 0.05);
  return formatHex(lch) || hex;
}

/**
 * Generate expanded token color settings
 */
function generateTokenColors(palette: ExtendedPalette) {
  const tokenColors: Array<{
    scope?: string | string[];
    settings: { foreground?: string; fontStyle?: string };
  }> = [];

  // Build token color entries from mapping
  const scopeToColor = new Map<string, string>();

  for (const [scope, colorKey] of Object.entries(TOKEN_MAPPING)) {
    const color = palette[colorKey];
    if (color) {
      scopeToColor.set(scope, color);
    }
  }

  // Group scopes by color
  const colorToScopes = new Map<string, string[]>();
  for (const [scope, color] of scopeToColor.entries()) {
    if (!colorToScopes.has(color)) {
      colorToScopes.set(color, []);
    }
    colorToScopes.get(color)!.push(scope);
  }

  // Generate token color entries
  for (const [color, scopes] of colorToScopes.entries()) {
    const settings: { foreground: string; fontStyle?: string } = {
      foreground: color,
    };

    // Add italic style for specific scopes
    const italicScopes = scopes.filter(s =>
      s.includes('comment') ||
      s.includes('variable') && !s.includes('parameter') ||
      s.includes('markup.italic') ||
      s.includes('entity.name.function')
    );

    if (italicScopes.length > 0 && italicScopes.length === scopes.length) {
      settings.fontStyle = 'italic';
    }

    tokenColors.push({
      scope: scopes.length === 1 ? scopes[0] : scopes,
      settings,
    });
  }

  // Add markup bold/italic (no color change)
  tokenColors.push(
    {
      scope: 'markup.bold',
      settings: { fontStyle: 'bold' },
    },
    {
      scope: 'markup.italic',
      settings: { fontStyle: 'italic' },
    }
  );

  return tokenColors;
}

/**
 * Export extension bundle
 */
export async function exportExtension_improved(
  lightPalette: ExtendedPalette,
  darkPalette: ExtendedPalette,
  themeName: string = 'img2theme'
) {
  const { exportExtension } = await import('./export');
  return exportExtension(
    toLegacyPalette(lightPalette),
    toLegacyPalette(darkPalette),
    themeName
  );
}

/**
 * Download single theme
 */
export async function downloadTheme_improved(
  theme: object,
  filename: string = 'img2theme.json'
) {
  // Import at runtime to avoid circular dependencies
  const exportModule = await import('./export');
  const { downloadTheme } = exportModule;
  downloadTheme(theme, filename);
}
