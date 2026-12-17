import { describe, it, expect } from "vitest";
import {
  ACCOUNTING_APPROVER_KEYS, ACCOUNTING_VIEW_KEYS, ROLE_BY_EMAIL, ROLE_EXTRA_KEYS, planDefaultCurrency, planRoleAssignments, seedAccess, seedAccountingRoles,
  seedRoleExtras,
} from "../../scripts/data-reset/access";
import { createSessions } from "../../scripts/data-reset/sessions";
import type { ResetConfig } from "../../scripts/data-reset/config";
import { TEST_USERS } from "../../tests/test-users";
import { fakeBackend } from "./fake-backend";

const cfg: ResetConfig = {
  backendUrl: "http://h", xAppId: "app", buCode: "BU-GR2VYNKQ", deployToken: "t",
  adminEmail: "carmensoftware.dev+admin@gmail.com",
};
const short = (email: string) => email.split("+")[1].split("@")[0];
const userIds = Object.fromEntries(TEST_USERS.map((u) => [u.email, `id-${short(u.email)}`]));
const roles = ["Accounting", "Approval", "HOD", "Purchase", "Requestor", "System Admin"].map((name) => ({
  id: `r-${name}`,
  name,
}));

describe("ROLE_BY_EMAIL", () => {
  it("gives every test account except admin one role", () => {
    const expected = TEST_USERS.map((u) => u.email).filter((e) => e !== cfg.adminEmail).sort();
    expect(Object.keys(ROLE_BY_EMAIL).sort()).toEqual(expected);
  });
});

describe("planRoleAssignments", () => {
  it("adds each account's role, leaving accounts that already hold it alone", () => {
    const current = [{ user_id: "id-purchase", role_ids: ["r-Purchase"] }];
    const { plans, problems } = planRoleAssignments(roles, current, userIds);
    expect(problems).toEqual([]);
    expect(plans).toContainEqual({ user_id: "id-requestor", application_role_id: { add: ["r-Requestor"] } });
    expect(plans).toContainEqual({ user_id: "id-storemanager", application_role_id: { add: ["r-Approval"] } });
    expect(plans).toContainEqual({ user_id: "id-budget", application_role_id: { add: ["r-Accounting"] } });
    expect(plans.map((p) => p.user_id)).not.toContain("id-purchase");
    expect(plans.map((p) => p.user_id)).not.toContain("id-admin");
    expect(plans).toHaveLength(7);
  });

  it("never removes a role an account already has", () => {
    const current = [{ user_id: "id-requestor", role_ids: ["r-HOD"] }];
    const { plans } = planRoleAssignments(roles, current, userIds);
    const requestor = plans.find((p) => p.user_id === "id-requestor");
    expect(requestor).toEqual({ user_id: "id-requestor", application_role_id: { add: ["r-Requestor"] } });
  });

  it("reports a role missing from the BU instead of guessing", () => {
    const { plans, problems } = planRoleAssignments(roles.filter((r) => r.name !== "Approval"), [], userIds);
    expect(problems).toEqual([`role "Approval" does not exist in the BU (needed by fc, gm, owner, storemanager)`]);
    expect(plans.map((p) => p.user_id)).not.toContain("id-fc");
  });
});

describe("planDefaultCurrency", () => {
  const bu = { id: "bu1", code: "BU-GR2VYNKQ", doc_version: 2, default_currency_id: null };
  const currencies = [{ id: "c-usd", code: "USD" }, { id: "c-thb", code: "THB" }];

  it("sets THB when the BU has no default currency", () => {
    expect(planDefaultCurrency(bu, currencies, "BU-GR2VYNKQ")).toEqual({
      body: { id: "bu1", doc_version: 2, default_currency_id: "c-thb" },
    });
  });

  it("leaves a BU that already has a default currency alone", () => {
    expect(planDefaultCurrency({ ...bu, default_currency_id: "c-usd" }, currencies, "BU-GR2VYNKQ")).toEqual({ body: null });
  });

  it("replaces a default currency that no longer exists — the reset re-creates currencies with new ids", () => {
    expect(planDefaultCurrency({ ...bu, default_currency_id: "c-gone" }, currencies, "BU-GR2VYNKQ")).toEqual({
      body: { id: "bu1", doc_version: 2, default_currency_id: "c-thb" },
    });
  });

  it("refuses when the admin's default BU is not TEST BU — the PATCH writes the caller's default BU", () => {
    expect(planDefaultCurrency({ ...bu, code: "OTHER" }, currencies, "BU-GR2VYNKQ")).toEqual({
      problem: "admin's default BU is OTHER, not BU-GR2VYNKQ — refusing to set its currency",
    });
  });

  it("reports a BU without a THB currency", () => {
    expect(planDefaultCurrency(bu, [{ id: "c-usd", code: "USD" }], "BU-GR2VYNKQ")).toEqual({
      problem: "no THB currency in BU-GR2VYNKQ to make the default",
    });
  });
});

describe("seedAccess", () => {
  const base = "/api/config/BU-GR2VYNKQ";
  const routes = {
    [`GET ${base}/application-roles`]: { data: roles },
    [`GET ${base}/user-application-roles`]: { data: [{ user_id: "id-purchase", role_ids: ["r-Purchase"] }] },
    [`GET /api/business-units`]: { data: { id: "bu1", code: "BU-GR2VYNKQ", doc_version: 2, default_currency_id: null } },
    [`GET ${base}/currencies`]: { data: [{ id: "c-thb", code: "THB" }] },
  };

  it("posts the missing roles and patches the BU's default currency, all as admin", async () => {
    const backend = fakeBackend(routes);
    const result = await seedAccess(createSessions(cfg, backend.fetchFn), cfg, userIds);
    expect(result).toMatchObject({ step: "access", created: 8, skipped: 1, failed: [] });
    const writes = backend.writesBy();
    expect(writes.every((c) => c.caller === cfg.adminEmail)).toBe(true);
    // The call the movement suite has run live (setup-fifo-roles.ts), one per account.
    const roleWrites = writes.filter((c) => c.method === "POST" && c.path === `${base}/user-application-roles`);
    expect(roleWrites).toHaveLength(7);
    expect(roleWrites.map((c) => c.body)).toContainEqual({ user_id: "id-requestor", application_role_id: { add: ["r-Requestor"] } });
    expect(writes.at(-1)).toMatchObject({
      method: "PATCH",
      path: "/api/business-units",
      body: { id: "bu1", doc_version: 2, default_currency_id: "c-thb" },
    });
  });

  it("records a refused write and carries on", async () => {
    const backend = fakeBackend({
      ...routes,
      [`POST ${base}/user-application-roles`]: (body: unknown) =>
        (body as { user_id: string }).user_id === "id-requestor" ? { __status: 403 } : { data: {} },
    });
    const result = await seedAccess(createSessions(cfg, backend.fetchFn), cfg, userIds);
    expect(result.failed).toEqual(["requestor: POST /api/config/BU-GR2VYNKQ/user-application-roles → 403"]);
    expect(result.created).toBe(7);
  });
});

describe("seedAccountingRoles", () => {
  const base = "/api/config/BU-GR2VYNKQ";
  // The BU's "Accounting" role lists every permission in the catalog (granted or not) — ids come from it.
  const catalogKeys = [...ACCOUNTING_APPROVER_KEYS, "accounting.ar.view"];
  const catalog = catalogKeys.map((k) => {
    const i = k.lastIndexOf(".");
    return { permission_id: `perm-${k}`, resource: k.slice(0, i), action: k.slice(i + 1), is_granted: false };
  });
  const routes = (over: Record<string, unknown> = {}) => ({
    [`GET ${base}/application-roles`]: { data: roles },
    [`GET ${base}/application-roles/r-Accounting`]: { data: { id: "r-Accounting", permissions: catalog } },
    [`GET ${base}/user-application-roles`]: { data: [] },
    [`POST ${base}/application-roles`]: (b: unknown) => ({ data: { id: `new-${(b as { application_role_name: string }).application_role_name}` } }),
    ...over,
  });

  it("creates the approver and viewer roles with only catalog keys and gives them to budget and requestor", async () => {
    const backend = fakeBackend(routes());
    const result = await seedAccountingRoles(createSessions(cfg, backend.fetchFn), cfg, userIds);
    expect(result).toEqual({ step: "accounting-roles", created: 4, skipped: 0, failed: [] });
    const writes = backend.writes();
    const created = writes.filter((c) => c.path === `${base}/application-roles`).map((c) => c.body as { application_role_name: string; permissions: { add: string[] } });
    expect(created.map((r) => r.application_role_name)).toEqual(["Accounting Approver", "Accounting Viewer"]);
    expect(created[0].permissions.add).toEqual(ACCOUNTING_APPROVER_KEYS.map((k) => `perm-${k}`));
    expect(created[1].permissions.add).toEqual(ACCOUNTING_VIEW_KEYS.map((k) => `perm-${k}`));
    // Approve / create / pay have no key in the catalog: the approver differs from the viewer only by void / post / reverse.
    expect(ACCOUNTING_APPROVER_KEYS.filter((k) => !(ACCOUNTING_VIEW_KEYS as readonly string[]).includes(k))).toEqual([
      "accounting.ap.void", "accounting.ar.void", "accounting.gl.void", "accounting.gl.post", "accounting.gl.reverse",
    ]);
    const assigned = writes.filter((c) => c.path === `${base}/user-application-roles`).map((c) => c.body);
    expect(assigned).toEqual([
      { user_id: "id-budget", application_role_id: { add: ["new-Accounting Approver"] } },
      { user_id: "id-requestor", application_role_id: { add: ["new-Accounting Viewer"] } },
    ]);
  });

  it("is idempotent: roles with every key and holders already in place write nothing", async () => {
    const full = catalog.map((p) => ({ ...p, is_granted: true }));
    const backend = fakeBackend(routes({
      [`GET ${base}/application-roles`]: { data: [...roles, { id: "r-A", name: "Accounting Approver" }, { id: "r-V", name: "Accounting Viewer" }] },
      [`GET ${base}/application-roles/r-A`]: { data: { id: "r-A", permissions: full } },
      [`GET ${base}/application-roles/r-V`]: { data: { id: "r-V", permissions: full } },
      [`GET ${base}/user-application-roles`]: { data: [{ user_id: "id-budget", role_ids: ["r-A"] }, { user_id: "id-requestor", role_ids: ["r-V"] }] },
    }));
    const result = await seedAccountingRoles(createSessions(cfg, backend.fetchFn), cfg, userIds);
    expect(result).toEqual({ step: "accounting-roles", created: 0, skipped: 4, failed: [] });
    expect(backend.writes()).toEqual([]);
  });

  it("names a key the catalog lacks instead of granting a ghost permission", async () => {
    const backend = fakeBackend(routes({
      [`GET ${base}/application-roles/r-Accounting`]: { data: { id: "r-Accounting", permissions: catalog.filter((p) => p.action !== "reverse") } },
    }));
    const result = await seedAccountingRoles(createSessions(cfg, backend.fetchFn), cfg, userIds);
    expect(result.failed).toEqual(["Accounting Approver: no such permission in the catalog: accounting.gl.reverse"]);
    expect(backend.writes().some((c) => c.path === `${base}/application-roles`)).toBe(true); // the viewer still goes in
  });
});

describe("seedRoleExtras", () => {
  const base = "/api/config/BU-GR2VYNKQ";
  const SEND = "procurement.purchase_order.send";
  // A role's own detail lists every permission in the catalog, granted or not.
  const detail = (granted: boolean, keys: string[] = [SEND, "procurement.purchase_order.view"]) => ({
    data: {
      id: "r-Purchase",
      permissions: keys.map((k) => {
        const i = k.lastIndexOf(".");
        return { permission_id: `perm-${k}`, resource: k.slice(0, i), action: k.slice(i + 1), is_granted: k === SEND ? granted : true };
      }),
    },
  });
  const routes = (over: Record<string, unknown> = {}) => ({
    [`GET ${base}/application-roles`]: { data: roles },
    [`GET ${base}/application-roles/r-Purchase`]: detail(false),
    ...over,
  });

  it("tops up only the Purchase role, with PO send", () => {
    // Mark as sent / Send to vendor are purchase's steps; the role-v2 keys come from the backend migration instead.
    expect(ROLE_EXTRA_KEYS).toEqual({ Purchase: [SEND] });
  });

  it("adds the missing key to the role and nothing else", async () => {
    const backend = fakeBackend(routes());
    const result = await seedRoleExtras(createSessions(cfg, backend.fetchFn), cfg);
    expect(result).toEqual({ step: "role-extras", created: 1, skipped: 0, failed: [] });
    expect(backend.writes()).toEqual([
      { method: "PUT", path: `${base}/application-roles/r-Purchase`, body: { permissions: { add: [`perm-${SEND}`] } } },
    ]);
  });

  it("is idempotent: a role that already holds the key is left alone", async () => {
    const backend = fakeBackend(routes({ [`GET ${base}/application-roles/r-Purchase`]: detail(true) }));
    const result = await seedRoleExtras(createSessions(cfg, backend.fetchFn), cfg);
    expect(result).toEqual({ step: "role-extras", created: 0, skipped: 1, failed: [] });
    expect(backend.writes()).toEqual([]);
  });

  it("names a key the catalog lacks instead of granting a ghost permission", async () => {
    const backend = fakeBackend(routes({ [`GET ${base}/application-roles/r-Purchase`]: detail(false, ["procurement.purchase_order.view"]) }));
    const result = await seedRoleExtras(createSessions(cfg, backend.fetchFn), cfg);
    expect(result.failed).toEqual([`Purchase: no such permission in the catalog: ${SEND}`]);
    expect(backend.writes()).toEqual([]);
  });

  it("reports a missing role, an unreadable role and a refused write", async () => {
    const noRole = fakeBackend(routes({ [`GET ${base}/application-roles`]: { data: roles.filter((r) => r.name !== "Purchase") } }));
    expect((await seedRoleExtras(createSessions(cfg, noRole.fetchFn), cfg)).failed).toEqual([
      `role "Purchase" does not exist in the BU — cannot grant ${SEND}`,
    ]);
    const unreadable = fakeBackend(routes({ [`GET ${base}/application-roles/r-Purchase`]: { __status: 500 } }));
    expect((await seedRoleExtras(createSessions(cfg, unreadable.fetchFn), cfg)).failed).toEqual([
      `GET ${base}/application-roles/r-Purchase (Purchase) → 500`,
    ]);
    const refused = fakeBackend(routes({ [`PUT ${base}/application-roles/r-Purchase`]: { __status: 403 } }));
    expect((await seedRoleExtras(createSessions(cfg, refused.fetchFn), cfg)).failed).toEqual([
      `PUT ${base}/application-roles/r-Purchase (Purchase) → 403`,
    ]);
  });
});
