#!/usr/bin/env node

import { spawn } from 'child_process';
import { stdin as input, stdout as output } from 'process';

const proc = spawn('node', ['dist/cli.js'], {
  cwd: 'C:/Users/Sandy/Documents/opencode_improver/.opencode/prd-builder',
  stdio: ['pipe', 'pipe', 'pipe']
});

const inputSequence = [
  '1', 'TaskMaster Pro',
  '1', 'Remote teams struggle to coordinate tasks across different time zones',
  '1', 'Real-time task sync, time zone scheduling, team collaboration, analytics',
  '1', 'Remote teams of 5-50 people, project managers',
  '1', 'Task completion rate, daily active users, team productivity scores',
  '1', 'Budget: $50k, Timeline: 6 months, Tech: Node.js/React',
  '1', 'MVP in 3 months, full launch in 6 months',
];

let index = 0;

proc.stdout.on('data', (data) => {
  const text = data.toString();
  process.stdout.write(text);

  if (index < inputSequence.length) {
    setTimeout(() => {
      proc.stdin.write(inputSequence[index] + '\n');
      index++;
    }, 100);
  }
});

proc.stderr.on('data', (data) => {
  console.error('STDERR:', data.toString());
});

proc.on('close', (code) => {
  console.log('\n\n=== Demo Complete ===\n');
  process.exit(0);
});

setTimeout(() => {
  console.log('\n\n=== Demo Timeout ===\n');
  proc.kill();
  process.exit(0);
}, 60000);
