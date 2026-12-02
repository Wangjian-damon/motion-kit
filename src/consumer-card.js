/**
 * consumer-card.js — Pure, zero-dependency formatters for compiled Skill consumer cards
 * and progressive-disclosure index tables (English-first by default, optional Chinese).
 *
 * Shared by scripts/build-registry.mjs and bin/cli.mjs (included in npm package `files`).
 */

export const NATURE_ORDER = ['反馈', '连续', '方向', '权重', '材质', '节奏'];

export const NATURE_EN_MAP = {
  '反馈': 'Feedback',
  '连续': 'Continuity',
  '方向': 'Direction',
  '权重': 'Weight',
  '材质': 'Material',
  '节奏': 'Rhythm',
};

export const PRODUCT_CORE_LAYERS = new Set(['motion', 'mobile']);

/**
 * Render a single zero-library-leak consumer effect card for the Skill package.
 * Defaults to English for global Open Skills compatibility; pass `{ lang: 'zh' }` for Chinese.
 */
export function renderConsumerCardMarkdown(card, { lang = 'en' } = {}) {
  const useZh = String(lang || 'en').toLowerCase() === 'zh';

  if (useZh) {
    const lines = [
      '---',
      `id: ${card.id}`,
      `name: ${card.name}`,
      `layer: ${card.layer}`,
      `nature: ${card.nature}`,
      `platform: ${card.platform}`,
      `source: ${card.source}`,
      '---',
      '',
      `# ${card.name} (${card.id})`,
      '',
      '## 跨平台实现规范',
      '',
      card.ai_assets?.prompt || '',
    ];
    if (card.ai_assets?.dont_do) {
      lines.push('', '## 禁止做法', '', card.ai_assets.dont_do);
    }
    lines.push('');
    return lines.join('\n');
  }

  const nameEn = card.name_en || card.name;
  const natureEn = NATURE_EN_MAP[card.nature] || card.nature;
  const sourceEn = card.source_en || card.source;
  const promptEn = card.ai_assets?.prompt_en || card.ai_assets?.prompt || '';
  const dontDoEn = card.ai_assets?.dont_do_en || card.ai_assets?.dont_do || '';

  const lines = [
    '---',
    `id: ${card.id}`,
    `name: ${nameEn}`,
    `layer: ${card.layer}`,
    `nature: ${natureEn}`,
    `platform: ${card.platform}`,
    `source: ${sourceEn}`,
    '---',
    '',
    `# ${nameEn} (${card.id})`,
    '',
    '## Framework-Agnostic Implementation Spec',
    '',
    promptEn,
  ];
  if (dontDoEn) {
    lines.push('', '## Do NOT Do', '', dontDoEn);
  }
  lines.push('');
  return lines.join('\n');
}

/**
 * Render the progressive-disclosure Skill index grouped by nature and tagged with
 * Product Core vs Showcase tiers. Defaults to English; pass `{ lang: 'zh' }` for Chinese.
 */
export function renderSkillIndexMarkdown(registry, { lang = 'en' } = {}) {
  const useZh = String(lang || 'en').toLowerCase() === 'zh';

  if (useZh) {
    const lines = [
      '# MotionKit 动效资产索引（自动生成）',
      '',
      '> 由 `node scripts/build-registry.mjs` 自动编译自 `effects/*.md`。请勿手改此文件。',
      `> 当前收录：**${registry.count}** 张纯净去库化跨平台动效资产卡。日常业务 UI 默认优先选用 \`Product\`（\`motion\` / \`mobile\`），\`Showcase\`（\`glass\` / \`3d\` / \`webgl\` / \`fun\`）仅在明确需要展示效果时按需启用。`,
      '',
    ];

    for (const nature of NATURE_ORDER) {
      const items = registry.effects.filter((e) => e.nature === nature);
      if (items.length === 0) continue;
      lines.push(`## ${nature}（${items.length}）`);
      lines.push('');
      lines.push('| id | 名称 | 分层 | 平台 | 一句话 | 消费卡 |');
      lines.push('|---|---|---|---|---|---|');
      for (const e of items) {
        const oneLine = e.summary.replace(/\r?\n+/g, ' ').replace(/\|/g, '\\|');
        const tier = PRODUCT_CORE_LAYERS.has(e.layer) ? `Product (${e.layer})` : `Showcase (${e.layer})`;
        lines.push(`| \`${e.id}\` | ${e.name} | ${tier} | ${e.platform} | ${oneLine} | \`./effects/${e.id}.md\` |`);
      }
      lines.push('');
    }
    return lines.join('\n');
  }

  const lines = [
    '# MotionKit Effect Spec Index (Auto-Generated)',
    '',
    '> Compiled automatically from `effects/*.md` via `node scripts/build-registry.mjs`. Do not edit manually.',
    `> Contains **${registry.count}** framework-agnostic, zero-library-leak motion specs. Prefer \`Product\` (\`motion\` / \`mobile\`) for everyday product UI; load \`Showcase\` (\`glass\` / \`3d\` / \`webgl\` / \`fun\`) only when explicitly requested.`,
    '',
  ];

  for (const nature of NATURE_ORDER) {
    const items = registry.effects.filter((e) => e.nature === nature);
    if (items.length === 0) continue;
    const natEn = NATURE_EN_MAP[nature] || nature;
    lines.push(`## ${natEn} (${items.length})`);
    lines.push('');
    lines.push('| id | Name | Tier | Platform | Summary | Spec |');
    lines.push('|---|---|---|---|---|---|');
    for (const e of items) {
      const nameEn = (e.name_en || e.name).replace(/\|/g, '\\|');
      const oneLine = (e.summary_en || e.summary).replace(/\r?\n+/g, ' ').replace(/\|/g, '\\|');
      const tier = PRODUCT_CORE_LAYERS.has(e.layer) ? `Product (${e.layer})` : `Showcase (${e.layer})`;
      lines.push(`| \`${e.id}\` | ${nameEn} | ${tier} | ${e.platform} | ${oneLine} | \`./effects/${e.id}.md\` |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
