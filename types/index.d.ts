/**
 * MotionKit public TypeScript definitions.
 */

export type LintSeverity = 'P0' | 'P1' | 'P2';
export type LintLanguage = 'en' | 'zh';

export interface LintRuleMeta {
  severity: LintSeverity;
  en: string;
  zh: string;
  fix_en: string;
  fix_zh: string;
}

export interface LintFinding {
  rule: string;
  severity: LintSeverity;
  line: number;
  message: string;
  fix: string;
  snippet: string;
}

export interface LintSummary {
  total: number;
  P0: number;
  P1: number;
  P2: number;
}

export interface LintResult {
  filename: string;
  findings: LintFinding[];
  summary: LintSummary;
}

export interface LintScore {
  files: number;
  issueFiles: number;
  total: number;
  P0: number;
  P1: number;
  P2: number;
  score: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
}

export interface SarifReport {
  $schema: string;
  version: '2.1.0';
  runs: Array<{
    tool: {
      driver: {
        name: string;
        informationUri: string;
        version: string;
        rules: Array<{
          id: string;
          shortDescription: { text: string };
          fullDescription: { text: string };
          defaultConfiguration: { level: 'error' | 'warning' | 'note' };
          properties: { severity: LintSeverity; tags: string[] };
        }>;
      };
    };
    results: Array<{
      ruleId: string;
      level: 'error' | 'warning' | 'note';
      message: { text: string };
      locations: Array<{
        physicalLocation: {
          artifactLocation: { uri: string };
          region: { startLine: number };
        };
      }>;
    }>;
  }>;
}

export const LINT_RULES: Record<string, LintRuleMeta>;
export const SUPPORTED_EXTENSIONS: Set<string>;

export function getUiCraftBaseline(lang?: LintLanguage): string;
export function lintSource(code: string, options?: { filename?: string; lang?: LintLanguage }): LintResult;
export function scoreLintResults(results: LintResult | LintResult[]): LintScore;
export function formatLintReport(results: LintResult | LintResult[], options?: { lang?: LintLanguage; showFix?: boolean }): string;
export function generateFixPrompt(results: LintResult | LintResult[], options?: { lang?: LintLanguage }): string;
export function formatLintSarif(results: LintResult | LintResult[], options?: { toolVersion?: string }): SarifReport;

export type StackId = 'react-tailwind' | 'vue' | 'taro-miniprogram' | 'swiftui' | 'flutter' | 'vanilla';
export type ToneId = 'restrained' | 'balanced' | 'showcase';
export type VisualDirectionId =
  | 'minimal-precision'
  | 'warm-editorial'
  | 'playful-consumer'
  | 'high-density-pro'
  | 'spatial-showcase';

export interface VisualDirectionMeta {
  id: VisualDirectionId;
  label_en: string;
  label_zh: string;
  guidelines_en: string[];
  guidelines_zh: string[];
}

export interface InheritedDesignTokens {
  hasTokens: boolean;
  cssVars: string[];
  colors: string[];
  fonts: string[];
  summary_en: string;
  summary_zh: string;
}

export interface MotionBudgetItem {
  id: string;
  name: string;
  layer: string;
  role: string;
  why: string;
  summary: string;
  skillRule: string;
}

export interface UiBlueprint {
  intent: string;
  archetypeId: string;
  archetypeName: string;
  secondaryArchetypeId: string | null;
  secondaryArchetypeName: string | null;
  matchedKeywords: string[];
  stack: StackId;
  stackName: string;
  tone: ToneId;
  toneName: string;
  visualDirection: VisualDirectionId;
  visualDirectionName: string;
  visualGuidelines: string[];
  inheritedDesign: InheritedDesignTokens;
  installableComponents: string[];
  installCommand: string;
  tempoScale: string;
  easing: string;
  layoutCraft: string[];
  motionBudget: MotionBudgetItem[];
  dontAnimate: string[];
  stackRules: string[];
}

export const SHADCN_COMPONENT_IDS: string[];
export const VISUAL_DIRECTIONS: VisualDirectionMeta[];

export interface ProjectProfile {
  rootDir: string;
  projectName: string;
  stack: string;
  libraries: string[];
  hasShadcnConfig: boolean;
  fileCount: number;
  extCounts: Record<string, number>;
  inheritedDesign: InheritedDesignTokens;
  craftScore: LintScore;
  worstFiles: Array<{
    filename: string;
    total: number;
    P0: number;
    P1: number;
    P2: number;
    score: number;
    grade: string;
    topRule: string;
  }>;
  topRules: Array<{ rule: string; count: number; severity: LintSeverity; fix: string }>;
  recommendedSpecs: string[];
  recommendedAdd: string[];
}

export function detectProjectProfile(options?: {
  rootDir?: string;
  pkgJson?: Record<string, unknown> | null;
  hasShadcnConfig?: boolean;
  files?: Array<{ filename: string; code: string }>;
  tokenSources?: Array<string | { path?: string; content: string }>;
  lang?: LintLanguage;
}): ProjectProfile;
export function scanProject(targetDir?: string, options?: { lang?: LintLanguage; maxFiles?: number }): ProjectProfile;
export function formatScanReport(profile: ProjectProfile, options?: { lang?: LintLanguage }): string;
export function renderTailoredCursorRule(profile: ProjectProfile, options?: { lang?: LintLanguage }): string;
export function matchesKeyword(textLower: string, kw: string): boolean;
export function detectStackFromIntent(intent?: string, explicitStack?: string): StackId;
export function detectToneFromIntent(intent?: string, explicitTone?: string): ToneId;
export function detectStyleFromIntent(intent?: string, explicitStyle?: string, archetypeId?: string, tone?: ToneId): VisualDirectionId;
export function extractDesignTokens(rawText?: string): InheritedDesignTokens;
export function composeUiBlueprint(
  intent?: string,
  options?: {
    stack?: string;
    tone?: string;
    style?: string;
    designContext?: string;
    lang?: LintLanguage;
    registry?: { effects?: unknown[] } | null;
  },
): UiBlueprint;
export function renderBlueprintPrompt(
  blueprint: UiBlueprint,
  options?: { lang?: LintLanguage; includeSpecDetails?: boolean },
): string;

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export type SpringPresetName = 'snappy' | 'smooth' | 'soft' | 'bouncy' | 'heavy' | 'gentle';

export const springPresets: Record<SpringPresetName, SpringConfig>;
export function stepResponse(cfg: SpringPresetName | SpringConfig, t: number): number;
export function settleTime(cfg: SpringPresetName | SpringConfig, precision?: number): number;
export function springEasing(
  cfg: SpringPresetName | SpringConfig,
  samples?: number,
): { easing: string; duration: number; points: number[]; overshoot: number };
export function springKeyframes(
  name: string,
  cfg: SpringPresetName | SpringConfig,
  options?: { samples?: number; prop?: 'translateY' | 'scale' | 'opacity' },
): string;
export function supportsLinear(): boolean;

export const durations: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
export const easings: {
  out: string;
  in: string;
  inOut: string;
  snap: string;
  overshoot: string;
  spring: string;
};
export const distances: { hover: number; lift: number; enter: number; section: number };
export const stagger: { tight: number; base: number; loose: number };
export const tokens: {
  durations: typeof durations;
  easings: typeof easings;
  distances: typeof distances;
  stagger: typeof stagger;
};
export function applyTokens(root?: { style?: CSSStyleDeclaration } | null, overrides?: Record<string, string | number>): boolean;
export function staggerDelay(i: number, step?: number, cap?: number): number;

export interface VueAppLike {
  directive(name: string, definition: unknown): unknown;
  config: { globalProperties: Record<string, unknown> };
}

declare const MotionKitPlugin: {
  install(app: VueAppLike, options?: { tokens?: Record<string, string | number> }): void;
};

export default MotionKitPlugin;
