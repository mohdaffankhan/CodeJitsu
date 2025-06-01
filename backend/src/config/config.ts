import {config as conf} from "dotenv";
conf();

const _config = {
    port: process.env.PORT,
    database_url: process.env.DATABASE_URL,
    direct_url: process.env.DIRECT_URL,
    env: process.env.NODE_ENV,
    jwt_secret: process.env.JWT_SECRET,
    judge0url: process.env.JUDGE0_API_URL,
    cors_origin: process.env.CORS_ORIGIN
}

export const config = Object.freeze(_config);