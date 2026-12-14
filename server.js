import Fastify from "fastify" ;
import {getTokenFromHeader, signToken, verifyToken} from "./jwt.js";
import { ResponseFacade} from "./response.js";


process.loadEnvFile()
const JWT_SECRET = process.env.JWT_SECRET


const fastify = Fastify({ logger: true });

fastify.post("/auth", async (request, reply) => {
    const {login, password} = request.body;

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


try {
    await fastify.listen({ port: 3000 });
} catch (err) {
    fastify.log.error(err);
    process.exit(1);
}