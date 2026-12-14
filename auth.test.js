import {describe, test, expect } from "@jest/globals"
import {getTokenFromHeader, signToken, verifyToken} from "./jwt.js";

describe("getTokenFromHeader", () => {
    describe("when header is empty", () => {
        test("Return null, when header is empty", async () => {
            const header = undefined

            const token = getTokenFromHeader(header)

            expect(token).toBeNull()
        })
    })

    describe("when header exist", () => {
        test("Get token from header", async () => {
            const header = "Bearer abc.def.ghi"

            const token = getTokenFromHeader(header)

            expect(token).toBe("abc.def.ghi")
        })

        test("but header is invalid", async () => {
            const header = "Basic abc.def.ghi"
            const token = getTokenFromHeader(header)
            expect(token).toBeNull()
        })

        test("but `Bearer` is empty", async () => {
            const header = "abc.def.ghi"
            const token = getTokenFromHeader(header)
            expect(token).toBeNull()
        })
    })
})

describe("signToken and verifyToken", () => {
    const secret = "test-secret"
    test("signs a jwt string",  () => {
        const token = signToken("admin", secret);
        expect(typeof token).toBe("string")
        expect(token.length).toBeGreaterThan(0);
    });

    test("Return payload, when token and  secret are correct", async () => {
        const token = signToken("admin", secret);
        const payload = verifyToken(token, secret);
        expect(payload).toBeTruthy();
    })
    test("Return null, when token is invalid", () => {
        const payload = verifyToken("not.a.valid.token", secret);
        expect(payload).toBeNull();
    });

    test("Return null, when secret is wrong", () => {
        const token = signToken("admin", secret);
        const payload = verifyToken(token, "wrong-secret");
        expect(payload).toBeNull();
    });

})

