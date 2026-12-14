import path from "node:path";
import Fastify from "fastify" ;
import fastifyStatic from "@fastify/static";
import {getTokenFromHeader, signToken, verifyToken} from "./jwt.js";
import { ResponseFacade} from "./response.js";

process.loadEnvFile()
const JWT_SECRET = process.env.JWT_SECRET
const API_URL = process.env.API_URL
const fastify = Fastify({ logger: true });
await fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, "public"),
});



fastify.post("/auth", async (request, reply) => {
    const {login, password} = request.body ?? {};

    if (!login || !password) {
        reply.code(400)
        return {message: "Name and password is required"};
    }
    if ( login === process.env.LOGIN && password === process.env.PASSWORD) {
        const token = signToken(login, JWT_SECRET)
        return { token} ;
    } else {
        reply.code(401)
        return {message: "Name and password is not verified"};
    }
});


fastify.addHook("onRequest", async (request, reply) => {
    if (!request.url.startsWith("/api/")) {
        return;
    }
    const token = getTokenFromHeader(request.headers.authorization);

    if (!token) {
        return new ResponseFacade(reply).unauthorized("Token is required")
    }

    const payload = verifyToken(token, JWT_SECRET);
    if(!payload) {
        return new ResponseFacade(reply).unauthorized("Token is invalid")
    }
    request.user =  payload;
})



fastify.get("/api/products", async (request, reply) => {
    if (!API_URL) {
        reply.code(502)
        return {message: "Bad Gateway"};
    }
    const url = new URL("/api/products",API_URL);
    for (const [key,value] of Object.entries(request.query ?? {})) {
        if (value !== undefined) {
            url.searchParams.set(key, String(value));
        }
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            reply.code(502);
            return {message: "Bad Gateway"};
        }
        return await response.json();
    } catch (err) {
        fastify.log.error(err);
        reply.code(502);
        return { message: "Bad Gateway" };
    }
});

try {
    await fastify.listen({ port: 3000 });
} catch (err) {
    fastify.log.error(err);
    process.exit(1);
}