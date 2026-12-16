import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { connectDB, disconnectDB } from "../src/config/database";
import { RefreshTokenModel } from "../src/models/refreshToken";
import { UserModel } from "../src/models/users";

describe("Auth API", () => {
    const testUser = {
        name: "Popo Test",
        email: `popo@elxample.com`,
        password: "123123123",
    };

    let testUserId: string | undefined;

    beforeAll(async () => {
        await connectDB();

        const response = await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        expect(response.status).toBe(201);
        testUserId = response.body._id;
    });

    afterAll(async () => {
        try {
            if (testUserId) {
                await RefreshTokenModel.deleteMany({ userId: testUserId });
                await UserModel.deleteOne({ _id: testUserId });
            }
        } finally {
            await disconnectDB();
        }
    });

    it("returns 401 when the protected route is called without a token", async () => {
        const response = await request(app)
            .get("/api/v1/auth/me");

        expect(response.status).toBe(401);
    });

    it("returns the signed-in user when the Bearer token is valid", async () => {
        const loginResponse = await request(app)
            .post("/api/v1/auth/login")
            .send({
                email: testUser.email,
                password: testUser.password,
            });

        expect(loginResponse.status).toBe(200);
        expect(loginResponse.body.token).toEqual(expect.any(String));

        const response = await request(app)
            .get("/api/v1/auth/me")
            .set("Authorization", `Bearer ${loginResponse.body.token}`);

        expect(response.status).toBe(200);
        expect(response.body.email).toBe(testUser.email);
    });

    it("returns 409 when registering an email that already exists", async () => {
        const response = await request(app)
            .post("/api/v1/auth/register")
            .send(testUser);

        expect(response.status).toBe(409);
    });
});