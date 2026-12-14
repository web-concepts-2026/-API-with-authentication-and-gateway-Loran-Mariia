// Дістає токен із заголовка "Authorization: Bearer <token>"
import jwt from "jsonwebtoken";
export function getTokenFromHeader(header) {
    if (!header || !header.startsWith("Bearer ")) {
        return null;
    }

    return header.split(" ")[1];
}

export function withTokenLogging(sign) {
    return(payload, secret, options) => {
        const token = sign(payload, secret, options);
        return token;
    }
}

export function signToken( login, secret, timeSec = Math.floor(Date.now()/1000)) {
    const iat = timeSec
    const exp = iat + 900;
    const payload = {login, iat, exp};
    return jwt.sign(payload, secret);
}

export function verifyToken(token ,secret,nowTimeSec = Math.floor(Date.now()/1000) ) {
    if (!token || !secret || typeof token !== "string" || typeof secret !== "string") {
        return null;
    }
    let payload;
    try {
        payload = jwt.verify(token, secret);
    } catch {
        return null;
    }

    if (!payload) {
        return null;
    }
    if (typeof payload.exp !== "number" || nowTimeSec >= payload.exp) {
        return null;
    }
    return payload
}


