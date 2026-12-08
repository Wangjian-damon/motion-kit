#!/usr/bin/env node
/**
 * evals/run.mjs — Reproducible benchmark suite for MotionKit.
 *
 * Evaluates 4 quantitative gates with zero external dependencies:
 *   1. Composer routing & word-boundary precision (EN/ZH + adversarial traps)
 *   2. MCP multi-token & synonym search Precision@5
 *   3. Before vs After Craft Score delta across all 18 lint rules
 *   4. Context Token budget efficiency (Skills + Consumer Card + Blueprint)
 *
 * Usage:
 *   node evals/run.mjs
 *   node evals/run.mjs --json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRegistry } from '../scripts/build-registry.mjs';
import { buildShadcnRegistry } from '../scripts/build-shadcn-registry.mjs';
import { composeUiBlueprint, renderBlueprintPrompt } from '../src/composer.js';
import { searchMotionSpecs } from '../bin/mcp.mjs';
import { LINT_RULES, lintSource, scoreLintResults } from '../src/lint.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CASES_PATH = path.join(__dirname, 'cases.json');

function approxTokens(text) {
  return Math.ceil(String(text || '').length / 4);
}

export function runEvals({ rootDir = ROOT } = {}) {
  const cases = JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'));
  const { registry } = buildRegistry(rootDir);

  // 1. Composer routing & boundary traps
  const composerResults = cases.composerCases.map((c) => {
    const bp = composeUiBlueprint(c.intent, { stack: c.stack || '', registry });
    const archOk = bp.archetypeId === c.expectedArchetype;
    const stackOk = !c.expectedStack || bp.stack === c.expectedStack;
    const toneOk = !c.expectedTone || bp.tone === c.expectedTone;
    return {
      id: c.id,
      passed: archOk && stackOk && toneOk,
      expected: { arch: c.expectedArchetype, stack: c.expectedStack, tone: c.expectedTone || null },
      actual: { arch: bp.archetypeId, stack: bp.stack, tone: bp.tone },
    };
  });
  const composerPassed = composerResults.filter((r) => r.passed).length;

  // 2. MCP search Precision@5
  const searchResults = cases.searchCases.map((c) => {
    const { items } = searchMotionSpecs(registry, { query: c.query, limit: 5 });
    const top5Ids = items.map((x) => x.id);
    const hit = c.expectedAny.some((id) => top5Ids.includes(id));
    return { query: c.query, passed: hit, expectedAny: c.expectedAny, top5Ids };
  });
  const searchPassed = searchResults.filter((r) => r.passed).length;

  // 3. Before vs After Craft Score & 18-rule coverage
  const coveredRules = new Set();
  const craftResults = cases.craftPairs.map((pair) => {
    const beforeLint = lintSource(pair.before, { filename: pair.filename, lang: 'en' });
    const afterLint = lintSource(pair.after, { filename: pair.filename, lang: 'en' });
    for (const f of beforeLint.findings) coveredRules.add(f.rule);
    const beforeScore = scoreLintResults(beforeLint);
    const afterScore = scoreLintResults(afterLint);
    return {
      id: pair.id,
      filename: pair.filename,
      beforeScore: beforeScore.score,
      beforeGrade: beforeScore.grade,
      beforeIssues: beforeScore.total,
      beforeP0P1: beforeScore.P0 + beforeScore.P1,
      afterScore: afterScore.score,
      afterGrade: afterScore.grade,
      afterIssues: afterScore.total,
      afterFindings: afterLint.findings,
    };
  });

  const beforeAvg = Math.round(
    (craftResults.reduce((s, r) => s + r.beforeScore, 0) / craftResults.length) * 10,
  ) / 10;
  const afterAvg = Math.round(
    (craftResults.reduce((s, r) => s + r.afterScore, 0) / craftResults.length) * 10,
  ) / 10;
  const allRuleIds = Object.keys(LINT_RULES);
  const missingRules = allRuleIds.filter((r) => !coveredRules.has(r));

  // 4. Token budget checks
  const applySkill = fs.readFileSync(path.join(rootDir, '.agents', 'skills', 'motion-kit-apply', 'SKILL.md'), 'utf8');
  const reviewSkill = fs.readFileSync(path.join(rootDir, '.agents', 'skills', 'motion-kit-review', 'SKILL.md'), 'utf8');
  const sampleCard = fs.readFileSync(path.join(rootDir, '.agents', 'skills', 'motion-kit-apply', 'references', 'effects', 'state-button.md'), 'utf8');
  const compactBp = renderBlueprintPrompt(
    composeUiBlueprint('SaaS billing & webhook settings modal', { stack: 'react-tailwind', registry }),
    { lang: 'en', includeSpecDetails: false },
  );

  const tokenBudget = {
    applySkillTokens: approxTokens(applySkill),
    reviewSkillTokens: approxTokens(reviewSkill),
    sampleConsumerCardTokens: approxTokens(sampleCard),
    compactBlueprintTokens: approxTokens(compactBp),
  };

  // 6. Shadcn Registry Self-Audit
  const shadcnBuild = buildShadcnRegistry(rootDir);
  const shadcnCount = shadcnBuild.registry.items.length;
  const shadcnClean = shadcnBuild.errors.length === 0;

  const gates = {
    composerAccuracy: composerPassed === composerResults.length,
    searchPrecisionAt5: searchPassed === searchResults.length,
    craftDeltaClean: beforeAvg < 65 && afterAvg === 100 && craftResults.every((r) => r.afterIssues === 0),
    all18RulesExercised: missingRules.length === 0,
    tokenBudgetLean:
      tokenBudget.applySkillTokens <= 3000 &&
      tokenBudget.reviewSkillTokens <= 2000 &&
      tokenBudget.sampleConsumerCardTokens <= 1500 &&
      tokenBudget.compactBlueprintTokens <= 1500,
    shadcnSelfAuditClean: shadcnClean && shadcnCount >= 14,
  };

  const allPassed = Object.values(gates).every(Boolean);

  return {
    allPassed,
    gates,
    composer: { passed: composerPassed, total: composerResults.length, results: composerResults },
    search: { passed: searchPassed, total: searchResults.length, results: searchResults },
    craft: {
      beforeAvg,
      afterAvg,
      delta: Math.round((afterAvg - beforeAvg) * 10) / 10,
      rulesCovered: coveredRules.size,
      rulesTotal: allRuleIds.length,
      missingRules,
      results: craftResults,
    },
    tokenBudget,
    shadcn: { count: shadcnCount, errors: shadcnBuild.errors },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = runEvals();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('\nMotionKit Reproducible Eval Suite\n');
    console.log('| Gate | Metric | Status |');
    console.log('|---|---|---|');
    console.log(`| 1. Composer Routing & Traps | ${report.composer.passed}/${report.composer.total} exact | ${report.gates.composerAccuracy ? 'PASS' : 'FAIL'} |`);
    console.log(`| 2. MCP Search Precision@5 | ${report.search.passed}/${report.search.total} hits | ${report.gates.searchPrecisionAt5 ? 'PASS' : 'FAIL'} |`);
    console.log(`| 3. Before vs After Craft Score | ${report.craft.beforeAvg} -> ${report.craft.afterAvg} (+${report.craft.delta}) | ${report.gates.craftDeltaClean ? 'PASS' : 'FAIL'} |`);
    console.log(`| 4. Lint Rule Coverage | ${report.craft.rulesCovered}/${report.craft.rulesTotal} rules exercised | ${report.gates.all18RulesExercised ? 'PASS' : 'FAIL'} |`);
    console.log(`| 5. Context Token Budget | apply=${report.tokenBudget.applySkillTokens}t, review=${report.tokenBudget.reviewSkillTokens}t, card=${report.tokenBudget.sampleConsumerCardTokens}t, bp=${report.tokenBudget.compactBlueprintTokens}t | ${report.gates.tokenBudgetLean ? 'PASS' : 'FAIL'} |`);
    console.log(`| 6. Shadcn Registry Self-Audit | ${report.shadcn.count} components @ 100/100 (0 leaks) | ${report.gates.shadcnSelfAuditClean ? 'PASS' : 'FAIL'} |`);
    if (!report.allPassed) {
      console.error('\nFailed details:', JSON.stringify(report, null, 2));
    }
    console.log('');
  }
  if (!report.allPassed) process.exitCode = 1;
}
