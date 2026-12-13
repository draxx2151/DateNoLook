import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { DevMemoryEmailAdapter } from "../src/services/emailService.js";
import {
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "../src/services/sessionService.js";
import {
  createTestPrisma,
  resetAndSeedTestDb,
  resolveTestEnv,
} from "./helpers/testDb.js";

const testEnv = resolveTestEnv();
const prisma = createTestPrisma(testEnv);

describe("dateNoLook Phase 7B Auth, Campus & Health API", () => {
  let emailAdapter: DevMemoryEmailAdapter;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetAndSeedTestDb(prisma);
    emailAdapter = new DevMemoryEmailAdapter();
    app = createApp({ prisma, env: testEnv, emailAdapter });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function registerAndVerifyUser(
    email = "alex@demo001.edu",
    password = "CampusPassword123",
    fullName = "Alex Mercer"
  ) {
    const regRes = await request(app)
      .post("/api/v1/auth/register")
      .send({
        fullName,
        email,
        password,
        campusCode: "DEMO001",
      });
    expect(regRes.status).toBe(201);

    const sent = emailAdapter.sentMessages.find((m) => m.to === email);
    expect(sent).toBeDefined();
    expect(sent!.otp).toMatch(/^\d{6}$/);

    const verifyRes = await request(app)
      .post("/api/v1/auth/verify-email")
      .send({ email, otp: sent!.otp });
    expect(verifyRes.status).toBe(200);

    return { regRes, verifyRes, otp: sent!.otp };
  }

  it("1 & 5. registers a student with Argon2id password hash, PENDING_VERIFICATION status, and no leaked hash", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      fullName: "Elena Vance",
      email: "  Elena@DEMO001.edu ",
      password: "StrongPassword123",
      campusCode: "demo001",
    });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("elena@demo001.edu");
    expect(res.body.user.accountStatus).toBe("PENDING_VERIFICATION");
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.verificationStatus).toBe("OTP_SENT");

    const dbUser = await prisma.user.findUniqueOrThrow({
      where: { email: "elena@demo001.edu" },
    });
    expect(dbUser.passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(dbUser.passwordHash).not.toBe("StrongPassword123");

    expect(emailAdapter.sentMessages).toHaveLength(1);
    expect(emailAdapter.sentMessages[0].otp).toMatch(/^\d{6}$/);
  });

  it("2. rejects malformed email and unapproved campus email domains", async () => {
    const badFormat = await request(app).post("/api/v1/auth/register").send({
      fullName: "Bad Email",
      email: "not-an-email",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });
    expect(badFormat.status).toBe(400);
    expect(badFormat.body.error.code).toBe("VALIDATION_ERROR");

    const wrongDomain = await request(app).post("/api/v1/auth/register").send({
      fullName: "Wrong Domain",
      email: "student@gmail.com",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });
    expect(wrongDomain.status).toBe(400);
    expect(wrongDomain.body.error.code).toBe("INVALID_CAMPUS_DOMAIN");
  });

  it("3. rejects unknown or invalid campus code", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      fullName: "Unknown Campus",
      email: "alex@demo001.edu",
      password: "StrongPassword123",
      campusCode: "INVALID999",
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_CAMPUS_CODE");
  });

  it("4. prevents duplicate account registration for the same email", async () => {
    await request(app).post("/api/v1/auth/register").send({
      fullName: "First User",
      email: "dup@demo001.edu",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });

    const dup = await request(app).post("/api/v1/auth/register").send({
      fullName: "Second User",
      email: "DUP@demo001.edu",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe("EMAIL_ALREADY_REGISTERED");
  });

  it("6 & 9. verifies email with valid OTP and prevents OTP reuse", async () => {
    const { verifyRes, otp } = await registerAndVerifyUser("verify@demo001.edu");
    expect(verifyRes.body.verified).toBe(true);
    expect(verifyRes.body.user.accountStatus).toBe("ACTIVE");
    expect(verifyRes.body.user.emailVerifiedAt).toBeTruthy();
    expect(verifyRes.body.user.campusVerifiedAt).toBeTruthy();

    // Reuse attempt must fail
    const reuse = await request(app)
      .post("/api/v1/auth/verify-email")
      .send({ email: "verify@demo001.edu", otp });
    expect(reuse.status).toBe(400);
    expect(reuse.body.error.code).toBe("INVALID_OTP");
  });

  it("7. rejects invalid OTP and tracks attempts", async () => {
    await request(app).post("/api/v1/auth/register").send({
      fullName: "Wrong Otp",
      email: "badotp@demo001.edu",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });

    const actualOtp = emailAdapter.sentMessages[0].otp;
    const wrongOtp = actualOtp === "000000" ? "999999" : "000000";

    const res = await request(app)
      .post("/api/v1/auth/verify-email")
      .send({ email: "badotp@demo001.edu", otp: wrongOtp });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("INVALID_OTP");

    const verif = await prisma.studentVerification.findFirstOrThrow({
      where: { user: { email: "badotp@demo001.edu" } },
    });
    expect(verif.otpAttempts).toBe(1);
  });

  it("8. rejects expired OTP", async () => {
    await request(app).post("/api/v1/auth/register").send({
      fullName: "Expired Otp",
      email: "expired@demo001.edu",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });

    await prisma.studentVerification.updateMany({
      where: { user: { email: "expired@demo001.edu" } },
      data: { otpExpiresAt: new Date(Date.now() - 60_000) },
    });

    const res = await request(app)
      .post("/api/v1/auth/verify-email")
      .send({
        email: "expired@demo001.edu",
        otp: emailAdapter.sentMessages[0].otp,
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("OTP_EXPIRED");
  });

  it("enforces resend OTP cooldown", async () => {
    await request(app).post("/api/v1/auth/register").send({
      fullName: "Cooldown User",
      email: "cooldown@demo001.edu",
      password: "StrongPassword123",
      campusCode: "DEMO001",
    });

    const resendTooSoon = await request(app)
      .post("/api/v1/auth/resend-otp")
      .send({ email: "cooldown@demo001.edu" });
    expect(resendTooSoon.status).toBe(429);
    expect(resendTooSoon.body.error.code).toBe("OTP_COOLDOWN_ACTIVE");
  });

  it("10, 13 & 14. logs in with HttpOnly hashed session cookie, persists /me, prevents fixation, and invalidates on logout", async () => {
    await registerAndVerifyUser("session@demo001.edu", "CampusPass123");

    const agent = request.agent(app);
    const loginRes = await agent.post("/api/v1/auth/login").send({
      email: "session@demo001.edu",
      password: "CampusPass123",
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe("session@demo001.edu");
    expect(loginRes.body.user.passwordHash).toBeUndefined();

    const setCookieHeader = loginRes.headers["set-cookie"]?.[0] ?? "";
    expect(setCookieHeader).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(setCookieHeader).toContain("HttpOnly");
    expect(setCookieHeader).toContain("SameSite=Lax");

    // Extract raw token to verify only its SHA-256 hash is stored in DB
    const rawToken = setCookieHeader
      .split(";")[0]
      .replace(`${SESSION_COOKIE_NAME}=`, "");
    const storedSession = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(rawToken) },
    });
    expect(storedSession).not.toBeNull();
    expect(storedSession!.tokenHash).not.toBe(rawToken);

    const meRes = await agent.get("/api/v1/auth/me");
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe("session@demo001.edu");
    expect(meRes.body.user.campus.code).toBe("DEMO001");

    // Re-login rotates session & revokes prior cookie (session fixation prevention)
    const login2 = await agent.post("/api/v1/auth/login").send({
      email: "session@demo001.edu",
      password: "CampusPass123",
    });
    expect(login2.status).toBe(200);
    const revokedOld = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(rawToken) },
    });
    expect(revokedOld?.revokedAt).not.toBeNull();

    // Logout invalidates active session
    const logoutRes = await agent.post("/api/v1/auth/logout");
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.loggedOut).toBe(true);

    const meAfterLogout = await agent.get("/api/v1/auth/me");
    expect(meAfterLogout.status).toBe(401);
  });

  it("11. rejects incorrect password", async () => {
    await registerAndVerifyUser("wrongpw@demo001.edu", "CampusPass123");

    const res = await request(app).post("/api/v1/auth/login").send({
      email: "wrongpw@demo001.edu",
      password: "NotThePassword999",
    });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
  });

  it("12. rejects unverified account login", async () => {
    await request(app).post("/api/v1/auth/register").send({
      fullName: "Unverified Student",
      email: "unverified@demo001.edu",
      password: "CampusPass123",
      campusCode: "DEMO001",
    });

    const res = await request(app).post("/api/v1/auth/login").send({
      email: "unverified@demo001.edu",
      password: "CampusPass123",
    });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("EMAIL_NOT_VERIFIED");
  });

  it("15. rejects suspended accounts on login and on existing sessions", async () => {
    await registerAndVerifyUser("suspended@demo001.edu", "CampusPass123");

    const agent = request.agent(app);
    const loginOk = await agent.post("/api/v1/auth/login").send({
      email: "suspended@demo001.edu",
      password: "CampusPass123",
    });
    expect(loginOk.status).toBe(200);

    await prisma.user.update({
      where: { email: "suspended@demo001.edu" },
      data: { accountStatus: "SUSPENDED" },
    });

    const meSuspended = await agent.get("/api/v1/auth/me");
    expect(meSuspended.status).toBe(403);
    expect(meSuspended.body.error.code).toBe("ACCOUNT_SUSPENDED");

    const loginSuspended = await request(app).post("/api/v1/auth/login").send({
      email: "suspended@demo001.edu",
      password: "CampusPass123",
    });
    expect(loginSuspended.status).toBe(403);
    expect(loginSuspended.body.error.code).toBe("ACCOUNT_SUSPENDED");
  });

  it("16. exposes public campus endpoints without leaking student records", async () => {
    await registerAndVerifyUser("private@demo001.edu", "CampusPass123");

    const listRes = await request(app).get("/api/v1/campuses");
    expect(listRes.status).toBe(200);
    expect(listRes.body.campuses).toHaveLength(1);
    expect(listRes.body.campuses[0].code).toBe("DEMO001");
    expect(listRes.body.campuses[0].allowedDomains).toContain("demo001.edu");
    expect(JSON.stringify(listRes.body)).not.toContain("private@demo001.edu");

    const singleRes = await request(app).get("/api/v1/campuses/demo001");
    expect(singleRes.status).toBe(200);
    expect(singleRes.body.campus.name).toBe("Demo University");

    const missingRes = await request(app).get("/api/v1/campuses/NOPE999");
    expect(missingRes.status).toBe(404);
    expect(missingRes.body.error.code).toBe("INVALID_CAMPUS_CODE");
  });

  it("reports database connectivity on GET /health", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
  });
});
