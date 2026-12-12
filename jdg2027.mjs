// JDG 2027 calculator for Poland: ZUS social contributions, składka zdrowotna (health contribution) and PIT
// for skala, liniowy and ryczałt, joint filing with a spouse, Mały ZUS Plus and an employee's net salary.
// The same arithmetic runs the calculators on https://jdgua.pl (Ukrainian) and https://jdgua.pl/ru/ (Russian).
// No dependencies, no DOM. Rates checked 12.12.2026; sources in README.md. Not tax advice.

/** 2027 parameters. */
export const P = {
  minWage: 4950, // minimum wage 2027, Dz.U. 2026 poz. 1213
  avgWage: 10033, // forecast average wage 2027, M.P. 2026 poz. 1098
  healthMin: 445.5, // minimum health contribution on skala and liniowy from February 2027
  ryczHealth: [498.35, 830.58, 1495.04], // ryczałt health contribution tiers valid until January 2027; February values are announced in January
  r: { emer: 0.1952, rent: 0.08, chor: 0.0245, wyp: 0.0167, fp: 0.0245 },
  linLimit: 15100, // liniowy: deductible health contribution limit 2027
  tierLimit: 100000, // ryczałt 8,5% up to 100 000 zł of revenue a year, 12,5% above (rent, accommodation and a few others)
  daninaFrom: 1000000 // danina solidarnościowa 4% above 1 mln zł (skala, liniowy)
};

/** Round to grosze. */
export function r2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }

/** Skala 2027: 12% up to 120 000 zł minus 3600 zł (kwota wolna 30 000 zł), 32% above. The 2027 reform was vetoed on 27.11.2026. */
export function skalaTax(x) { return x <= 120000 ? Math.max(0, 0.12 * x - 3600) : 10800 + 0.32 * (x - 120000); }

/** Contribution bases: preferential ZUS and the Mały ZUS Plus floor (30% of minimum wage), full ZUS and the ceiling (60% of forecast average wage). */
export const BASE = { pref: r2(0.3 * P.minWage), full: r2(0.6 * P.avgWage) };

/** Social contributions from any base. Fundusz Pracy is due only when the base is at least the minimum wage. */
export function socialBase(base, chor = true) {
  const o = {
    base,
    emer: r2(base * P.r.emer),
    rent: r2(base * P.r.rent),
    chor: chor ? r2(base * P.r.chor) : 0,
    wyp: r2(base * P.r.wyp),
    fp: base >= P.minWage ? r2(base * P.r.fp) : 0
  };
  o.total = r2(o.emer + o.rent + o.chor + o.wyp + o.fp);
  return o;
}

/**
 * Social contributions of a JDG by stage.
 * @param {0|1|2} stage 0 = ulga na start (no social contributions), 1 = preferential ZUS, 2 = full ZUS
 * @param {boolean} chor voluntary sickness insurance (chorobowa)
 */
export function social(stage, chor = true) {
  if (stage === 0) return { base: 0, emer: 0, rent: 0, chor: 0, wyp: 0, fp: 0, total: 0 };
  return socialBase(stage === 1 ? BASE.pref : BASE.full, chor);
}

/**
 * Monthly taxes and contributions of a JDG. Revenue and costs are the same every month.
 * @param {object} i
 * @param {number} i.rev monthly revenue (przychód), zł net of VAT
 * @param {number} [i.cost] monthly costs (koszty); ignored on ryczałt
 * @param {'skala'|'liniowy'|'ryczalt'} i.form tax form
 * @param {number|'tier'} [i.ryczRate] ryczałt rate, e.g. 0.12 (IT) or 0.085 (most services); 'tier' = 8,5% / 12,5% above 100 000 zł
 * @param {0|1|2} i.stage ZUS stage, see social()
 * @param {boolean} [i.chor] chorobowa
 * @param {number} [i.loss] past years' loss to deduct this year
 * @param {boolean} [i.joint] joint filing with a spouse (skala only)
 * @param {number} [i.spouseGross] spouse's monthly gross salary on umowa o pracę (0 = no income)
 */
export function calc(i) {
  const rev = Math.max(0, +i.rev || 0), cost = Math.max(0, +i.cost || 0), lossIn = Math.max(0, +i.loss || 0);
  const s = social(i.stage, i.chor !== false);
  const inc = rev - cost;
  const R = rev * 12, C = cost * 12, S = s.total * 12;
  // Fundusz Pracy is not a social insurance contribution: on skala and liniowy it is a business cost,
  // on ryczałt it lowers neither the tax nor the health contribution tier.
  const SI = (s.total - s.fp) * 12;
  let health;
  if (i.form === 'ryczalt') {
    const RS = R - SI;
    health = P.ryczHealth[RS <= 60000 ? 0 : RS <= 300000 ? 1 : 2];
  } else {
    const rate = i.form === 'liniowy' ? 0.049 : 0.09;
    health = Math.max(r2(rate * Math.max(0, inc - s.total)), P.healthMin);
  }
  const H = health * 12;
  let tax = 0, b, before, lossUsed = 0, danina = 0;
  if (i.form === 'skala' || i.form === 'liniowy') {
    before = Math.max(0, R - C - S - (i.form === 'liniowy' ? Math.min(H, P.linLimit) : 0));
    lossUsed = Math.min(lossIn, before);
    b = Math.round(before - lossUsed);
    tax = i.form === 'skala' ? skalaTax(b) : 0.19 * b;
    danina = 0.04 * Math.max(0, before - lossUsed - P.daninaFrom);
  } else {
    // Ryczałt: social contributions and 50% of the health contribution come off revenue.
    before = Math.max(0, R - SI - 0.5 * H);
    lossUsed = Math.min(lossIn, before);
    b = Math.round(before - lossUsed);
    if (i.ryczRate === 'tier') {
      const hi = Math.max(0, R - P.tierLimit), lo = Math.min(R, P.tierLimit), k = R > 0 ? b / R : 0;
      tax = 0.085 * lo * k + 0.125 * hi * k;
    } else {
      tax = (+i.ryczRate || 0.12) * b;
    }
  }
  const pit = r2((Math.round(tax) + Math.round(danina)) / 12);
  const out = r2(s.total + health + pit);
  // Joint filing (skala only): tax = 2 x tax(half of combined income); the difference comes back after PIT-36.
  let jointRefund = 0;
  if (i.form === 'skala' && i.joint) {
    const g = Math.max(0, +i.spouseGross || 0);
    const d2 = Math.max(0, Math.round(12 * (g - r2(g * 0.1371)) - 3000));
    const separate = Math.round(skalaTax(b)) + Math.round(skalaTax(d2));
    const together = Math.round(2 * skalaTax((b + d2) / 2));
    jointRefund = separate - together >= 10 ? separate - together : 0;
  }
  return { rev, cost, inc: r2(inc), social: s, health, pit, out, net: r2(rev - cost - out),
    jointRefund, taxBase: b, lossUsed, lossLeft: Math.max(0, lossIn - lossUsed), danina: Math.round(danina) };
}

/**
 * Mały ZUS Plus 2027: social contributions from last year's figures.
 * Base = income / days x 30 x 0,5, kept between the preferential and the full base.
 * Income: revenue minus costs on skala and liniowy, half of revenue on ryczałt. Right to it: revenue up to 120 000 zł.
 * @param {object} i
 * @param {number} i.rev last year's revenue (przychód), zł
 * @param {number} [i.cost] last year's costs without social contributions (skala, liniowy)
 * @param {'skala'|'liniowy'|'ryczalt'} i.form last year's tax form
 * @param {number} [i.days] days the JDG ran last year (365 for the whole year)
 * @param {boolean} [i.chor] chorobowa
 */
export function malyZusPlus(i) {
  const days = +i.days || 365;
  const income = i.form === 'ryczalt' ? (+i.rev || 0) * 0.5 : (+i.rev || 0) - (+i.cost || 0);
  const monthly = r2(income / days * 30);
  const base = Math.min(BASE.full, Math.max(BASE.pref, r2(monthly * 0.5)));
  const s = socialBase(base, i.chor !== false);
  const full = socialBase(BASE.full, i.chor !== false).total;
  return { eligible: (+i.rev || 0) <= 120000 * days / 365, monthlyIncome: monthly, base, social: s,
    savingMonthly: r2(full - s.total), savingYearly: r2((full - s.total) * 12) };
}

/**
 * Employee on umowa o pracę, 2027, one month: PIT-2 filed (300 zł less tax a month), standard costs 250 zł,
 * below the 32% threshold and the 30x contribution cap; no PPK, no ulga dla młodych.
 * @param {number} gross monthly gross salary, zł
 */
export function employee(gross) {
  const g = +gross || 0;
  const zus = r2(g * 0.0976) + r2(g * 0.015) + r2(g * 0.0245);
  const health = r2((g - zus) * 0.09);
  const pit = Math.max(0, Math.round(Math.round(g - zus - 250) * 0.12 - 300));
  const employer = r2(g * 0.0976) + r2(g * 0.065) + r2(g * 0.0167) + r2(g * 0.0245) + r2(g * 0.001);
  return { gross: g, zus: r2(zus), health, pit, net: r2(g - zus - health - pit), employer: r2(employer), cost: r2(g + employer) };
}
