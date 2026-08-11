const assert = require('assert');
const { heuristicPlan } = require('../src/taskweaver.js');

function run() {
  const plan = heuristicPlan('Test goal', 1);
  assert.strictEqual(plan.goal, 'Test goal');
  assert.ok(plan.phases.length === 4, 'should produce 4 phases');
  assert.ok(plan.phases[0].steps.length > 0, 'phases should have steps');
  console.log('✔ taskweaver tests passed');
}

run();
