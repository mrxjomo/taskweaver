#!/usr/bin/env node
/**
 * taskweaver — an AI-powered task decomposer that breaks big goals into
 * actionable steps.
 *
 * Works offline using a heuristic decomposition strategy, or with a real LLM
 * if you set ANTHROPIC_API_KEY.
 *
 * Usage:
 *   node src/taskweaver.js plan "Launch a SaaS product"
 *   node src/taskweaver.js plan "Learn Spanish" --depth 2 --format json
 *   node src/taskweaver.js plan "Write a book" --format markdown > plan.md
 */

const fs = require('fs');

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      args[k] = v === undefined ? argv[++i] : v;
    } else {
      args._.push(a);
    }
  }
  return args;
}

const PHASE_TEMPLATES = [
  { phase: 'Define & Scope', verbs: ['Clarify the end goal and success criteria for', 'List constraints (time, budget, skills) for', 'Identify who/what this depends on for'] },
  { phase: 'Plan', verbs: ['Break down the major milestones for', 'Sequence the milestones by dependency for', 'Estimate rough effort/time for each milestone of'] },
  { phase: 'Execute', verbs: ['Start the first milestone of', 'Build a minimal working version related to', 'Iterate based on early feedback on'] },
  { phase: 'Review & Ship', verbs: ['Test/validate the result against the goal:', 'Polish and fix issues found in', 'Share/launch/deliver the outcome of'] },
];

/** Heuristic, offline decomposition: generates a phase → steps tree. */
function heuristicPlan(goal, depth = 1) {
  const tree = { goal, phases: [] };
  for (const { phase, verbs } of PHASE_TEMPLATES) {
    const steps = verbs.map((v) => ({ step: `${v} "${goal}"`, subSteps: [] }));
    if (depth > 1) {
      for (const s of steps) {
        s.subSteps = [
          `Write down what "done" looks like for: ${s.step}`,
          `Set a deadline or checkpoint for: ${s.step}`,
        ];
      }
    }
    tree.phases.push({ phase, steps });
  }
  return tree;
}

async function llmPlan(goal, depth) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `Break the goal "${goal}" into a JSON object of the exact shape ` +
            `{"goal": string, "phases": [{"phase": string, "steps": [{"step": string, "subSteps": string[]}]}]}. ` +
            `Use ${depth > 1 ? '2-3' : '0'} subSteps per step. Respond with ONLY the JSON, no prose, no markdown fences.`,
        }],
      }),
    });
    const data = await res.json();
    const text = (data.content || []).map((b) => b.text || '').join('\n').trim();
    return JSON.parse(text.replace(/^```json\n?|```$/g, ''));
  } catch {
    return null;
  }
}

function toMarkdown(tree) {
  const lines = [`# Plan: ${tree.goal}`, ''];
  for (const p of tree.phases) {
    lines.push(`## ${p.phase}`);
    for (const s of p.steps) {
      lines.push(`- [ ] ${s.step}`);
      for (const sub of s.subSteps || []) {
        lines.push(`  - [ ] ${sub}`);
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

function toText(tree) {
  const lines = [`🎯 Goal: ${tree.goal}`, ''];
  for (const p of tree.phases) {
    lines.push(`▸ ${p.phase}`);
    for (const s of p.steps) {
      lines.push(`   • ${s.step}`);
      for (const sub of s.subSteps || []) {
        lines.push(`      - ${sub}`);
      }
    }
    lines.push('');
  }
  return lines.join('\n');
}

async function main() {
  const [, , cmd, ...rest] = process.argv;
  const args = parseArgs(rest);

  if (cmd !== 'plan') {
    console.log('taskweaver — AI-powered task decomposer\n');
    console.log('Usage:');
    console.log('  plan "<goal>" [--depth 1|2] [--format text|markdown|json]');
    return;
  }

  const goal = args._.join(' ') || args.goal;
  if (!goal) {
    console.error('Provide a goal, e.g.: taskweaver plan "Launch a SaaS product"');
    process.exit(1);
  }
  const depth = parseInt(args.depth || '1', 10);
  const format = args.format || 'text';

  let tree = await llmPlan(goal, depth);
  let source = 'AI (Claude)';
  if (!tree) {
    tree = heuristicPlan(goal, depth);
    source = 'heuristic (offline)';
  }

  if (format === 'json') {
    console.log(JSON.stringify(tree, null, 2));
  } else if (format === 'markdown') {
    console.log(toMarkdown(tree));
  } else {
    console.error(`(source: ${source})\n`);
    console.log(toText(tree));
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error('Error:', err.message);
    process.exit(1);
  });
}

module.exports = { heuristicPlan, toMarkdown, toText };
