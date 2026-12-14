import Fastify from "fastify";
import jwt from "jsonwebtoken";
import {getTokenFromHeader, withTokenLogging} from "./jwt.js";

process.loadEnvFile()
const JWT_SECRET = process.env.JWT_SECRET
const signToken = withTokenLogging(jwt.sign)

const fastify = Fastify({ logger: true });

fastify.get("/", async (request, reply) => {
    console.log("3. handler");
    return { hello: "world" };
});

fastify.addHook("onRequest", async (request, reply) => {
    console.log("1. onRequest:", request.method, request.url);
});

fastify.addHook("preHandler", async (request, reply) => {
    console.log("2. preHandler");
});

fastify.addHook("onResponse", async (request, reply) => {
    console.log("4. onResponse, статус:", reply.statusCode);
});

fastify.decorate("appName", "Todo API");

fastify.decorateRequest("requestTime", null);

fastify.addHook("onRequest", async (request, reply) => {
    request.requestTime = new Date().toLocaleTimeString("uk-UA");
});


const users = []

let nextUserId = 1;

fastify.post("/register", async (request, reply) => {
    const { name, password } = request.body;

    if (!name || !password) {
        reply.code(400)
        return {message: "Name and password is required"};
    }

    const exists = users.find((u) => u.name === name);

    if (exists) {
        reply.code(409)
        return {message: "User already exists"};
    }

    const newUser = {id: nextUserId, name, password};
    nextUserId++
    users.push(newUser)

    reply.code(201)
    return { id:newUser.id, name: newUser.name };
})

fastify.post("/login", async (request, reply) => {
    const {name, password} = request.body;

    if (!name || !password) {
        reply.code(401)
        return {message: "Name and password is required"};
    }

    const user = users.find((u) => u.name === name && u.password === password);

    if (!user) {
        reply.code(401)
        return { message: "User does not exist" };
    }

    const token = signToken(
        {id: user.id, name: name},
        JWT_SECRET,
        {expiresIn: "1h"}
    )

    return { token }
})

fastify.addHook("onRequest", async (request, reply) => {
    if (request.url === "/register" || request.url === "/login") {
        return;
    }

    const token = getTokenFromHeader(request.headers.authorization);

    if (!token) {
        return new ResponseFacade(reply).unauthorized("Token is required")
    }

    try {
        request.user = jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return new ResponseFacade(reply).unauthorized("Token is invalid")
    }
})

fastify.get("/me", async (request, reply) => {
    return request.user;
})

try {
    await fastify.listen({ port: 3000 });
} catch (err) {
    fastify.log.error(err);
    process.exit(1);
}