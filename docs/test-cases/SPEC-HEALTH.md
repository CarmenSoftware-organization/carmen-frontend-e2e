# Spec Health — what the suite actually tests

**Generated file — do not edit.** Run `bun audit:spec-health` to refresh.

Counting TC-IDs answers how many cases a spec *declares*. This counts how many
of them run, and how many of those assert anything. A case that is skipped, or
that runs without an `expect(...)`, reports green and checks nothing.

| | Count |
| --- | --- |
| Cases declared | 1422 |
| **Running** | **1422** |
| Skipped | 0 |
| Fixme | 0 |
| **Dormant** (skipped + fixme) | **0%** |
| Running cases asserting only through a page-object helper | 21 |
| **Running cases asserting nothing at all** | **154** |
| Running cases whose assertions are all trivial | 0 |
| Running cases behind an in-body skip guard | 24 |
| Assertions in running cases | 3827 |

**Trivial** means the assertion cannot fail — `expect(true).toBe(true)` and friends.
**Helper** counts calls like `pr.expectSavedToast()`: the page object asserts, so the case is fine —
it just does not say so in its own body. Only the last row is a case that checks nothing.

> **What this cannot see:** an assertion helper is recognised by its name (`expectSomething`).
> A page-object method that asserts under another name — `verifyX`, `assertY` — still reads as
> silent here. Open the case before acting on a number; the count is a place to look, not a verdict.

**Guard** counts running cases holding an in-body `test.skip(condition, ...)`. Dormant does not
include them: the case is declared as running and the reporter shows it, but whether it executes
is decided at runtime by a locator count or a seeded row. A guard that is always true is a case
that never runs and never says so — `304-pr-purchaser-journey.spec.ts` reads as 0% dormant while
four of its cases skip every run, because the page object looks for fields in a collapsed row that
only exist once the row is expanded. A high guard count is a place to look, not a verdict.

**Catch** counts `.catch(...)` calls in the file; they usually wrap an action, but one
wrapped around an assertion turns a failure into a pass, so a high count is worth a look.

## Per spec

Sorted by dormant share, then by cases that assert nothing.

| Spec | Run | Skip | Fixme | Dormant | Asserts nothing | Helper only | Trivial only | Guarded | Assertions | Catch |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `601-cn.spec.ts` | 107 | 0 | 0 | 0% | **61** | 0 | 0 | 0 | 143 | 0 |
| `301-pr.spec.ts` | 106 | 0 | 0 | 0% | **47** | 0 | 0 | 0 | 120 | 0 |
| `401-po.spec.ts` | 51 | 0 | 0 | 0% | **32** | 0 | 0 | **1** | 66 | 0 |
| `201-my-approvals.spec.ts` | 20 | 0 | 0 | 0% | **12** | 0 | 0 | 0 | 15 | 0 |
| `141-sales-consumption.spec.ts` | 21 | 0 | 0 | 0% | **1** | 0 | 0 | **1** | 139 | 0 |
| `721-sr-issue.spec.ts` | 4 | 0 | 0 | 0% | **1** | 1 | 0 | 0 | 3 | 1 |
| `001-login.spec.ts` | 27 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 46 | 2 |
| `002-spa-smoke.spec.ts` | 5 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 14 | 0 |
| `010-department.spec.ts` | 21 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 57 | 2 |
| `020-unit.spec.ts` | 13 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 32 | 0 |
| `029-business-type.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 35 | 0 |
| `030-extra-cost.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 34 | 0 |
| `031-adjustment-type.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 28 | 0 |
| `032-credit-term.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 34 | 0 |
| `040-currency.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 37 | 1 |
| `041-exchange-rate.spec.ts` | 3 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 4 | 0 |
| `042-tax-profile.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 34 | 0 |
| `043-certification.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 45 | 0 |
| `044-eco.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 27 | 0 |
| `079-delivery-point.spec.ts` | 50 | 0 | 0 | 0% | 0 | 0 | 0 | **2** | 102 | 9 |
| `080-location.spec.ts` | 17 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 37 | 0 |
| `081-chart-of-account-mapping.spec.ts` | 13 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 47 | 0 |
| `082-chart-of-accounts.spec.ts` | 16 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 42 | 1 |
| `083-shelf.spec.ts` | 8 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 19 | 0 |
| `1001-campaign.spec.ts` | 25 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 65 | 1 |
| `101-product-category.spec.ts` | 23 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 44 | 1 |
| `110-op-category.spec.ts` | 13 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 28 | 0 |
| `111-cuisine.spec.ts` | 17 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 36 | 4 |
| `121-recipe-equipment-category.spec.ts` | 12 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 22 | 0 |
| `131-equipment-category.spec.ts` | 12 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 22 | 0 |
| `140-import-pos.spec.ts` | 8 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 60 | 0 |
| `150-vendor.spec.ts` | 31 | 0 | 0 | 0% | 0 | 1 | 0 | 0 | 57 | 1 |
| `159-pl.spec.ts` | 22 | 0 | 0 | 0% | 0 | 1 | 0 | 0 | 52 | 0 |
| `160-pl-template.spec.ts` | 32 | 0 | 0 | 0% | 0 | 7 | 0 | 0 | 54 | 0 |
| `302-pr-creator-journey.spec.ts` | 42 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 105 | 0 |
| `303-pr-approver-journey.spec.ts` | 28 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 80 | 0 |
| `304-pr-purchaser-journey.spec.ts` | 31 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 92 | 0 |
| `310-pr-template.spec.ts` | 32 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 111 | 0 |
| `311-pr-returned-flow.spec.ts` | 12 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 42 | 0 |
| `312-pr-lifecycle.spec.ts` | 5 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 15 | 1 |
| `402-po-purchaser-journey.spec.ts` | 31 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 80 | 0 |
| `403-po-approver-journey.spec.ts` | 19 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 71 | 0 |
| `404-po-lifecycle.spec.ts` | 5 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 19 | 1 |
| `501-grn.spec.ts` | 54 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 182 | 2 |
| `502-grn-lifecycle.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 12 | 1 |
| `602-cn-reason.spec.ts` | 14 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 31 | 0 |
| `603-cn-lifecycle.spec.ts` | 7 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 22 | 0 |
| `701-sr.spec.ts` | 35 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 160 | 0 |
| `702-sr-lifecycle.spec.ts` | 5 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 18 | 1 |
| `710-wastage-reporting.spec.ts` | 18 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 67 | 0 |
| `711-stock-replenishment.spec.ts` | 36 | 0 | 0 | 0% | 0 | 0 | 0 | **1** | 110 | 0 |
| `720-stock-issue.spec.ts` | 20 | 0 | 0 | 0% | 0 | 0 | 0 | **1** | 55 | 0 |
| `731-inventory-adjustment.spec.ts` | 12 | 0 | 0 | 0% | 0 | 11 | 0 | 0 | 4 | 0 |
| `732-inventory-adjustment-stock.spec.ts` | 19 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 114 | 0 |
| `801-ap-invoice.spec.ts` | 21 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 115 | 0 |
| `802-ap-doc-types.spec.ts` | 10 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 51 | 0 |
| `803-ap-payment.spec.ts` | 10 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 55 | 0 |
| `804-ap-payment-approvals.spec.ts` | 7 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 37 | 0 |
| `805-ap-from-grn.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 38 | 0 |
| `806-ar-invoice.spec.ts` | 49 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 228 | 0 |
| `810-journal-voucher.spec.ts` | 15 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 101 | 0 |
| `811-jv-template.spec.ts` | 7 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 35 | 0 |
| `820-accounting-settings.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 14 | 0 |
| `900-period-end.spec.ts` | 19 | 0 | 0 | 0% | 0 | 0 | 0 | **1** | 48 | 0 |
| `910-period-close-prestep.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | **2** | 8 | 1 |
| `911-period-close-blockers.spec.ts` | 1 | 0 | 0 | 0% | 0 | 0 | 0 | **1** | 1 | 0 |
| `912-period-close-start-gate.spec.ts` | 7 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 9 | 0 |
| `914-period-close-out-of-period-docs.spec.ts` | 7 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 14 | 0 |
| `916-period-close-fix-guards.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 11 | 0 |
| `917-period-close-new-rules.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | **3** | 12 | 0 |
| `918-period-close-start.spec.ts` | 1 | 0 | 0 | 0% | 0 | 0 | 0 | **1** | 6 | 0 |
| `919-period-close-active-period.spec.ts` | 11 | 0 | 0 | 0% | 0 | 0 | 0 | **7** | 15 | 0 |
| `920-period-close-close-gate.spec.ts` | 1 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 7 | 0 |
| `921-period-close-count.spec.ts` | 1 | 0 | 0 | 0% | 0 | 0 | 0 | **1** | 3 | 0 |
| `922-period-close-verify.spec.ts` | 4 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 9 | 0 |
| `923-period-close-ledger-views.spec.ts` | 3 | 0 | 0 | 0% | 0 | 0 | 0 | 0 | 12 | 0 |
| `924-period-close-close.spec.ts` | 2 | 0 | 0 | 0% | 0 | 0 | 0 | **2** | 8 | 0 |
