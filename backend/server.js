const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true
    })
);

app.use(morgan("dev"));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: "Too many requests, try again later."
});

app.use(limiter);

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/locations", require("./routes/locationRoutes"));
app.use("/api/tours", require("./routes/tourRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/hotels", require("./routes/hotelRoutes"));
app.use("/api/hotel-bookings", require("./routes/hotelBookingRoutes"));

app.get("/api/proxy-image", (req, res) => {
    const rawUrl = req.query.url;
    if (!rawUrl) return res.status(400).send("url query param required");
    try {
        const https = require("https");
        const http = require("http");
        const fetchImage = (destUrl, redirects = 0) => {
            if (redirects > 3) return res.status(502).send("Too many redirects");
            const parsedDest = new URL(destUrl);
            const client = parsedDest.protocol === "https:" ? https : http;

            client.get(destUrl, {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8"
                }
            }, (remoteRes) => {
                if (remoteRes.statusCode >= 300 && remoteRes.statusCode < 400 && remoteRes.headers.location) {
                    const nextUrl = new URL(remoteRes.headers.location, destUrl).href;
                    return fetchImage(nextUrl, redirects + 1);
                }
                if (remoteRes.statusCode !== 200) {
                    return res.status(remoteRes.statusCode).send("Failed to fetch image");
                }
                res.setHeader("Content-Type", remoteRes.headers["content-type"] || "image/jpeg");
                res.setHeader("Cache-Control", "public, max-age=86400");
                remoteRes.pipe(res);
            }).on("error", (err) => {
                res.status(502).send("Proxy error: " + err.message);
            });
        };

        fetchImage(rawUrl);
    } catch (e) {
        res.status(400).send("Invalid URL: " + e.message);
    }
});

app.get("/", (req, res) => {
    res.send("Travel website API is running");
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
