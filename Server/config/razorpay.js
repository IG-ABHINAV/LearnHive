const Razorpay = require("razorpay");

const hasRazorpayEnv = Boolean(
  process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET
);

exports.instance = hasRazorpayEnv
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY,
      key_secret: process.env.RAZORPAY_SECRET,
    })
  : null;
