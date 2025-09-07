const request = require("supertest");
const app = require("../app");

describe("Auth APIs", () => {
  it("signup should return 201", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      first_name: "Test",
      email: "test@test.com",
      password: "Test@1234",
    });
    expect(res.statusCode).toEqual(201);
  });
});
