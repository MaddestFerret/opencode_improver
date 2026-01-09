#!/usr/bin/env node

import { spawn } from 'child_process';
import { stdin as input, stdout as output } from 'process';

const proc = spawn('node', ['dist/cli.js'], {
  cwd: 'C:/Users/Sandy/Documents/opencode_improver/.opencode/prd-builder',
  stdio: ['pipe', 'pipe', 'pipe']
});

const answers = [
  '1',     // Answer now
  'TaskMaster Pro', // Product name
  '1',     // Answer now
  'Remote teams struggle to coordinate tasks across different time zones', // Problem
  '1',     // Answer now
  'Real-time task sync, time zone scheduling, team collaboration, analytics', // Features
  '1',     // Answer now
  'Remote teams of 5-50 people, project managers', // Users
  '1',     // Answer now
  'Task completion rate, daily active users, team productivity scores', // Success metrics
  '1',     // Answer now
  'Budget: $50k, Timeline: 6 months, Tech: Node.js/React', // Constraints
  '1',     // Answer now
  'MVP in 3 months, full launch in 6 months', // Timeline
];

let answerIndex = 0;

proc.stdout.on('data', (data) => {
  const text = data.toString();
  process.stdout.write(text);

  if (answerIndex < answers.length) {
    const answer = answers[answerIndex];
    setTimeout(() => {
      proc.stdin.write(answer + '\n');
      answerIndex++;
    }, 300);
  } else {
    setTimeout(() => {
      proc.stdin.write('4\n'); // Advise Me
      answerIndex++;
    }, 1000);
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
}, 120000);
