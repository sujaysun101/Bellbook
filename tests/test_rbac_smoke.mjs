import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const ts = require("typescript");

function loadTsModule(relPath, mocks = {}) {
  const fullPath = path.join(repoRoot, relPath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    fileName: fullPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (Object.prototype.hasOwnProperty.call(mocks, specifier)) {
      return mocks[specifier];
    }
    if (specifier.startsWith(".")) {
      const resolved = path.resolve(path.dirname(fullPath), specifier);
      const tsCandidate = resolved.endsWith(".ts") ? resolved : `${resolved}.ts`;
      if (fs.existsSync(tsCandidate)) {
        return loadTsModule(path.relative(repoRoot, tsCandidate), mocks);
      }
    }
    return require(specifier);
  };

  const wrapped = vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname) { ${outputText}\n});`,
    { filename: fullPath },
  );
  wrapped(mod.exports, localRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

const nextServerStub = {
  NextRequest: class NextRequest {},
  NextResponse: {
    json(body, init = {}) {
      return {
        status: init.status ?? 200,
        body,
      };
    },
  },
};

function makeReq(token) {
  return {
    cookies: {
      get(name) {
        if (name === "bellbook_session" && token) {
          return { value: token };
        }
        return undefined;
      },
    },
  };
}

const authEdge = loadTsModule("src/lib/auth-edge.ts");
const auth = loadTsModule("src/lib/auth.ts", {
  "next/server": nextServerStub,
  "./auth-edge": authEdge,
});
const rbac = loadTsModule("src/lib/rbac.ts", {
  "next/server": nextServerStub,
  "./auth": auth,
});

const savedEnv = {};
const ENV_KEYS = [
  "AUTH_SECRET",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "ADMIN_NAME",
  "ANTHROPIC_API_KEY",
];

function resetAuthGlobals() {
  delete globalThis.__bellbookUsers;
  delete globalThis.__bellbookAdminFingerprint;
}

describe("Bellbook RBAC smoke tests", () => {
  beforeEach(() => {
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
    process.env.AUTH_SECRET = "test-secret-for-rbac-smoke-suite-32bytes";
    resetAuthGlobals();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
    resetAuthGlobals();
  });

  it("enforces role hierarchy (admin > staff > viewer) and rejects unknown roles", () => {
    assert.ok(rbac.ROLE_HIERARCHY.admin > rbac.ROLE_HIERARCHY.staff);
    assert.ok(rbac.ROLE_HIERARCHY.staff > rbac.ROLE_HIERARCHY.viewer);

    assert.equal(rbac.hasRole("admin", "admin"), true);
    assert.equal(rbac.hasRole("admin", "staff"), true);
    assert.equal(rbac.hasRole("admin", "viewer"), true);

    assert.equal(rbac.hasRole("staff", "admin"), false);
    assert.equal(rbac.hasRole("staff", "staff"), true);
    assert.equal(rbac.hasRole("staff", "viewer"), true);

    assert.equal(rbac.hasRole("viewer", "admin"), false);
    assert.equal(rbac.hasRole("viewer", "staff"), false);
    assert.equal(rbac.hasRole("viewer", "viewer"), true);

    assert.equal(rbac.hasRole(null, "viewer"), false);
    assert.equal(rbac.hasRole("superadmin", "viewer"), false);
    assert.equal(rbac.hasAnyRole("staff", ["admin", "staff"]), true);
    assert.equal(rbac.hasAnyRole("viewer", ["admin", "staff"]), false);
  });

  it("ensures no role can bypass mandatory staff draft approval", () => {
    for (const entry of rbac.ROLE_MATRIX) {
      assert.equal(entry.permissions.bypassDraftApproval, false);
    }
  });

  it("requireRole returns 401 when logged out, 403 for insufficient role, 200 when authorized", () => {
    const loggedOut = rbac.requireRole(makeReq(undefined), "admin");
    assert.equal(loggedOut.ok, false);
    assert.equal(loggedOut.status, 401);
    assert.equal(loggedOut.response.status, 401);

    const viewerToken = auth.signSessionToken({
      id: "u-viewer",
      email: "viewer@example.com",
      name: "Viewer User",
      innName: "Cedar & Salt Inn",
      role: "viewer",
    });
    const viewerToAdmin = rbac.requireRole(makeReq(viewerToken), "admin");
    assert.equal(viewerToAdmin.ok, false);
    assert.equal(viewerToAdmin.status, 403);
    assert.equal(viewerToAdmin.response.status, 403);

    const staffToken = auth.signSessionToken({
      id: "u-staff",
      email: "staff@example.com",
      name: "Staff User",
      innName: "Cedar & Salt Inn",
      role: "staff",
    });
    const staffToAdmin = rbac.requireRole(makeReq(staffToken), "admin");
    assert.equal(staffToAdmin.ok, false);
    assert.equal(staffToAdmin.status, 403);
    assert.equal(staffToAdmin.response.status, 403);

    const staffToStaff = rbac.requireRole(makeReq(staffToken), "staff");
    assert.equal(staffToStaff.ok, true);
    assert.equal(staffToStaff.session.role, "staff");

    const adminToken = auth.signSessionToken({
      id: "u-admin",
      email: "admin@example.com",
      name: "Admin User",
      innName: "Cedar & Salt Inn",
      role: "admin",
    });
    const adminToAdmin = rbac.requireRole(makeReq(adminToken), "admin");
    assert.equal(adminToAdmin.ok, true);
    assert.equal(adminToAdmin.session.role, "admin");
  });

  it("preserves role in signed session tokens across Node and Edge verifiers", async () => {
    for (const role of ["admin", "staff", "viewer"]) {
      const token = auth.signSessionToken({
        id: `u-${role}`,
        email: `${role}@example.com`,
        name: `Test ${role}`,
        innName: "Cedar & Salt Inn",
        role,
      });

      const nodeVerified = auth.verifySessionToken(token);
      assert.ok(nodeVerified);
      assert.equal(nodeVerified.role, role);

      const edgeVerified = await authEdge.verifySessionTokenEdge(token);
      assert.ok(edgeVerified);
      assert.equal(edgeVerified.role, role);
    }
  });

  it("invalidates tampered payload (privilege escalation) or tampered signature", async () => {
    const viewerToken = auth.signSessionToken({
      id: "u-viewer",
      email: "viewer@example.com",
      name: "Viewer",
      innName: "Cedar & Salt Inn",
      role: "viewer",
    });

    const [payloadB64, sigB64] = viewerToken.split(".");
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    decoded.role = "admin";
    const escalatedPayload = Buffer.from(JSON.stringify(decoded)).toString("base64url");
    const tamperedPayloadToken = `${escalatedPayload}.${sigB64}`;

    assert.equal(auth.verifySessionToken(tamperedPayloadToken), null);
    assert.equal(await authEdge.verifySessionTokenEdge(tamperedPayloadToken), null);

    const tamperedSigToken = `${payloadB64}.${sigB64.slice(0, -1)}${sigB64.endsWith("A") ? "B" : "A"}`;
    assert.equal(auth.verifySessionToken(tamperedSigToken), null);
    assert.equal(await authEdge.verifySessionTokenEdge(tamperedSigToken), null);
  });

  it("seeds default admin idempotently strictly from env vars without leaking secrets", () => {
    // Missing env vars -> no admin account seeded
    assert.equal(auth.ensureAdminUser(), null);
    assert.equal(auth.getRoleCounts().byRole.admin, 0);
    assert.deepEqual(auth.getAdminConfigStatus(), {
      adminEmailConfigured: false,
      adminPasswordConfigured: false,
      adminNameConfigured: false,
      authSecretConfigured: true,
      anthropicApiKeyConfigured: false,
    });

    const randomPassword = crypto.randomBytes(16).toString("hex");
    process.env.ADMIN_EMAIL = "owner@example.inn";
    process.env.ADMIN_PASSWORD = randomPassword;
    process.env.ADMIN_NAME = "Property Owner";

    const first = auth.ensureAdminUser();
    const second = auth.ensureAdminUser();
    assert.ok(first);
    assert.ok(second);
    assert.equal(first.role, "admin");
    assert.equal(first.email, "owner@example.inn");
    assert.equal(first.name, "Property Owner");
    assert.equal(first.passwordHash, second.passwordHash);
    assert.equal(auth.verifyPassword(randomPassword, first.passwordHash), true);
    assert.equal(auth.getRoleCounts().byRole.admin, 1);

    const statusJson = JSON.stringify(auth.getAdminConfigStatus());
    assert.equal(statusJson.includes(randomPassword), false);
    assert.equal(statusJson.includes("owner@example.inn"), false);
  });
});
