import {describe, test,jest, expect, afterEach } from "@jest/globals"
import Fastify from "fastify"
import {getTokenFromHeader, signToken, verifyToken} from "./jwt.js";
import {ResponseFacade} from "./response.js";
const secret = "test-secret";
class MockClassA {}

class MockClassB {
    constructor(classA) {
        this.classA = classA;
    }
}

describe("Get /api/products gateway", () => {

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test("returns the same instance", () => {
        const token = signToken("admin", secret);
        const payload = verifyToken(token, secret);
        expect(payload).toBeTruthy();
    })
})