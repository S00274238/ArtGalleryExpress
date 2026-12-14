import express, { Application, Request, Response } from "express";
import artRoutes from "./routes/arts";
import authRoutes from "./routes/auth";
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from "./config/swagger";
import cors from 'cors';
import cookieParser from 'cookie-parser';


const app: Application = express();

app.use(cors({
    origin: 'http://localhost:4200',
    credentials: true
}))
app.use(cookieParser());
app.use(express.json());
app.use('/api/v1/arts', artRoutes);
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);


app.use('/api/v1/auth', authRoutes);

app.get("/ping", async (_req: Request, res: Response) => {
    res.json({
        message: "hello chudik"
    });
});


app.use((req, _res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
});


export { app };