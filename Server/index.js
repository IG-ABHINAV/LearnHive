const express = require("express");
const app = express();

const userRoutes = require("./routes/User");
const profileRoutes = require("./routes/Profile");
const paymentRoutes = require("./routes/Payments");
const courseRoutes = require("./routes/Course");
const contactRoutes = require("./routes/Contact");

const database = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const {cloudinaryConnect } = require("./config/cloudinary");
const fileUpload = require("express-fileupload");
const dotenv = require("dotenv");

dotenv.config();
const PORT = process.env.PORT || 4000;
const hasBackendEnv = Boolean(process.env.MONGODB_URL);
const hasCloudinaryEnv = Boolean(
	process.env.CLOUD_NAME && process.env.API_KEY && process.env.API_SECRET
);

//database connect
if (hasBackendEnv) {
	database.connectDB();
} else {
	console.warn("Backend environment variables are missing. API routes will return 503 until configured.");
}
//middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
	cors({
		origin: true,
		credentials: true,
	})
)
// app.use((req, res, next) => {
// 	res.header('Access-Control-Allow-Origin', '*');
// 	next();
//   });
app.use(
	fileUpload({
		useTempFiles:true,
		tempFileDir:"/tmp",
	})
)
//cloudinary connection
if (hasCloudinaryEnv) {
	cloudinaryConnect();
}

// Contact uses only its configured mailbox, not MongoDB.
app.use("/api/v1/reach", contactRoutes);

app.use((req, res, next) => {
	if (!hasBackendEnv && req.path.startsWith("/api/v1")) {
		return res.status(503).json({
			success: false,
			message:
				"Backend environment variables are not configured. Add the Server env vars in Vercel and redeploy.",
		});
	}

	next();
});

//routes
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/payment", paymentRoutes);


//def route

app.get("/", (req, res) => {
	return res.json({
		success:true,
		message:'Your server is up and running....'
	});
});

if (require.main === module) {
	app.listen(PORT, () => {
		console.log(`App is running at ${PORT}`)
	})
}

module.exports = app;

