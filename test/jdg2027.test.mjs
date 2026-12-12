import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calc, social, malyZusPlus, employee, BASE } from '../jdg2027.mjs';

test('ZUS 2027 by stage, with chorobowa', () => {
  assert.equal(social(0).total, 0);
  assert.equal(social(1).total, 469.85);
  assert.equal(social(2).total, 2052.15);
  assert.equal(social(2, false).total, 1904.66);
  assert.deepEqual(BASE, { pref: 1485, full: 6019.8 });
});

test('skala, full ZUS, 15 000 revenue and 1 500 costs a month', () => {
  const r = calc({ rev: 15000, cost: 1500, form: 'skala', stage: 2 });
  assert.equal(r.health, 1030.31);
  assert.equal(Math.round(r.pit), 1363);
  assert.equal(Math.round(r.net), 9054);
});

test('10 000 revenue, 1 000 costs, skala: net by ZUS stage', () => {
  const n = [0, 1, 2].map((stage) => calc({ rev: 10000, cost: 1000, form: 'skala', stage }).net);
  assert.deepEqual(n, [7410, 7038.86, 5788.79]);
});

test('joint filing with a spouse without income gives a refund', () => {
  const r = calc({ rev: 15000, cost: 1500, form: 'skala', stage: 2, joint: true, spouseGross: 0 });
  assert.equal(r.jointRefund, 7075);
});

test('Mały ZUS Plus: 80 000 revenue, 10 000 costs, whole year', () => {
  const m = malyZusPlus({ rev: 80000, cost: 10000, form: 'skala', days: 365 });
  assert.equal(m.base, 2876.71);
  assert.equal(m.social.total, 910.19);
  assert.equal(m.eligible, true);
});

test('employee, minimum wage 4 950 gross', () => {
  assert.equal(employee(4950).net, 3703.93);
  assert.equal(employee(10000).cost, 12048);
});
