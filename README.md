# JDG ZUS calculator 2027 (Poland)

[![test](https://github.com/yaryank/jdg-zus-calculator-2027/actions/workflows/test.yml/badge.svg)](https://github.com/yaryank/jdg-zus-calculator-2027/actions/workflows/test.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE) [![Online calculator](https://img.shields.io/badge/online-jdgua.pl-0F7A5C.svg)](https://jdgua.pl/kalkulator-jdg/)

Open-source calculator of taxes and contributions for a **JDG** (jednoosobowa działalność gospodarcza, sole proprietorship) in Poland, **2027 rates**: ZUS social contributions by stage, **składka zdrowotna** (health contribution) and **PIT** on **skala**, **liniowy** and **ryczałt**, joint filing with a spouse, **Mały ZUS Plus**, and an employee's net salary on umowa o pracę.

This is the calculation engine behind the free calculators on **[jdgua.pl](https://jdgua.pl)** (Ukrainian) and **[jdgua.pl/ru](https://jdgua.pl/ru/)** (Russian). One file, no dependencies, no DOM, tested.

> **Rates checked on 12 December 2026.** Values for 2027 that are announced later (the ryczałt health contribution from February 2027) will be updated here and on jdgua.pl. Written with the help of Claude (Anthropic) and checked against the calculators on jdgua.pl.

**Українською:** [нижче](#українською) · онлайн-калькулятор: [jdgua.pl/kalkulator-jdg](https://jdgua.pl/kalkulator-jdg/)

## Try it online

| What | Ukrainian | Russian |
|---|---|---|
| JDG calculator: ZUS, health contribution, PIT, net income | [Калькулятор JDG](https://jdgua.pl/kalkulator-jdg/) | [Калькулятор JDG](https://jdgua.pl/ru/kalkulator-jdg/) |
| Skala vs liniowy vs ryczałt comparison | [Skala, liniowy чи ryczałt](https://jdgua.pl/formy-opodatkowania/) | [Skala, liniowy или ryczałt](https://jdgua.pl/ru/formy-opodatkowania/) |
| Mały ZUS Plus 2027 | [Mały ZUS Plus](https://jdgua.pl/maly-zus-plus/) | [Mały ZUS Plus](https://jdgua.pl/ru/maly-zus-plus/) |
| Ulga na start and preferential ZUS | [Ulga na start](https://jdgua.pl/ulga-na-start/) | [Ulga na start](https://jdgua.pl/ru/ulga-na-start/) |
| Taxes in Poland 2027: employee and JDG | [Податки в Польщі](https://jdgua.pl/podatki-w-polsce/) | [Налоги в Польше](https://jdgua.pl/ru/podatki-w-polsce/) |

## Usage

Node 18+ or any modern browser (ES module):

```js
import { calc, social, malyZusPlus, employee } from './jdg2027.mjs';

// 10 000 zł revenue and 1 000 zł costs a month, skala, full ZUS with chorobowa
const r = calc({ rev: 10000, cost: 1000, form: 'skala', stage: 2, chor: true });
// r.social.total 2052.15, r.health 625.31, r.pit 533.75, r.out 3211.21, r.net 5788.79

calc({ rev: 15000, form: 'ryczalt', ryczRate: 0.12, stage: 2 });  // ryczałt 12% (IT)
calc({ rev: 15000, cost: 1500, form: 'skala', stage: 2, joint: true, spouseGross: 0 }).jointRefund; // 7075 a year

social(1).total;                                                    // 469.85, preferential ZUS
malyZusPlus({ rev: 80000, cost: 10000, form: 'skala' }).social.total; // 910.19
employee(4950).net;                                                 // 3703.93, minimum wage
```

`stage`: 0 = ulga na start (no social contributions), 1 = preferential ZUS (24 months), 2 = full ZUS.
`form`: `'skala'`, `'liniowy'`, `'ryczalt'`; for ryczałt `ryczRate` is e.g. `0.12` or `0.085`, or `'tier'` for 8,5% / 12,5% above 100 000 zł.
All amounts are monthly, in zł; revenue and costs are assumed equal every month.

## 2027 parameters

Checked on 12.12.2026.

| Parameter | 2027 | Source |
|---|---|---|
| Minimum wage | 4 950 zł | Dz.U. 2026 poz. 1213 |
| Forecast average wage | 10 033 zł | M.P. 2026 poz. 1098 |
| Full ZUS with chorobowa (base 6 019,80 zł) | 2 052,15 zł | 60% of the forecast average wage |
| Preferential ZUS with chorobowa (base 1 485 zł) | 469,85 zł | 30% of the minimum wage |
| Minimum health contribution, skala and liniowy | 445,50 zł | from February 2027 |
| Health contribution, ryczałt | 498,35 / 830,58 / 1 495,04 zł | values until January 2027; February values are announced in January |
| PIT skala | 12% up to 120 000 zł, 32% above, kwota wolna 30 000 zł | ustawa o PIT; the 2027 reform was vetoed on 27.11.2026 |
| PIT liniowy | 19%, health contribution deductible up to 15 100 zł | ustawa o PIT |
| Mały ZUS Plus | revenue up to 120 000 zł last year | ustawa o systemie ubezpieczeń społecznych, art. 18c |

Simplifications: no ulga na dzieci or other tax reliefs, no own JDG of the spouse, equal months. The full list of what the calculators cover, with official sources, is on [jdgua.pl](https://jdgua.pl).

## Tests

```
node --test
```

Values in the tests are cross-checked with the calculators on jdgua.pl.

## Disclaimer

Approximate calculations for information only. This is not tax, legal or accounting advice and not *doradztwo podatkowe* within the meaning of the Polish Act on tax advisory services (ustawa o doradztwie podatkowym). Rates and rules may change; the code may contain errors. The authors are not liable for decisions made on the basis of these calculations (see also the [LICENSE](LICENSE), provided "as is"). Check your case with an accountant ([how to choose one](https://jdgua.pl/ksiegowy-dla-jdg/)) or the tax office. Terms of use of the website: [jdgua.pl/regulamin](https://jdgua.pl/regulamin/).

**Zastrzeżenie (PL).** Obliczenia mają charakter wyłącznie informacyjny i orientacyjny. Nie stanowią doradztwa podatkowego w rozumieniu ustawy o doradztwie podatkowym ani porady prawnej lub księgowej. Stawki i przepisy mogą się zmienić, a kod może zawierać błędy. Autorzy nie ponoszą odpowiedzialności za decyzje podjęte na podstawie tych obliczeń. Swoją sytuację należy sprawdzić z księgowym lub w urzędzie skarbowym.

---

## Українською

Відкритий код розрахунку податків і внесків для **JDG у Польщі за ставками 2027 року**: ZUS за етапами (ulga na start, пільговий, повний), składka zdrowotna, PIT на skala, liniowy і ryczałt, спільна декларація з чоловіком чи дружиною, Mały ZUS Plus і зарплата працівника на umowie o pracę.

Цей код рахує безкоштовні калькулятори на **[jdgua.pl](https://jdgua.pl)** українською та **[jdgua.pl/ru](https://jdgua.pl/ru/)** російською:

- [Калькулятор JDG: скільки залишиться на руки](https://jdgua.pl/kalkulator-jdg/)
- [Skala, liniowy чи ryczałt: що обрати у 2027](https://jdgua.pl/formy-opodatkowania/)
- [Mały ZUS Plus 2027: хто має право і скільки платити](https://jdgua.pl/maly-zus-plus/)
- [Як відкрити JDG покроково](https://jdgua.pl/jak-zalozyc-jdg/)
- [Податки в Польщі 2027: працівник і JDG](https://jdgua.pl/podatki-w-polsce/)

Ставки перевірено 12.12.2026; значення на 2027 рік, які оголосять пізніше (składka zdrowotna на ryczałt з лютого 2027), оновимо тут і на jdgua.pl. Код написано з допомогою Claude (Anthropic) і звірено з калькуляторами на jdgua.pl.

Розрахунки орієнтовні й мають лише інформаційний характер. Це не податкова консультація (не doradztwo podatkowe за польським законом), не юридична чи бухгалтерська порада. Ставки і правила можуть змінитися, код може містити помилки. Автори не відповідають за рішення, прийняті на підставі цих розрахунків. Свою ситуацію перевірте з бухгалтером або в податковій.

## License

MIT, see [LICENSE](LICENSE).
