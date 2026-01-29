import nodemailer from "nodemailer";
import "dotenv/config";

// ✅ Free SMTP with Gmail (or any email)
// Make sure to enable "Less secure apps" in Gmail or use App Passwords
// Or you can use any free SMTP service like Mailtrap for testing

// export const mailer = nodemailer.createTransport({
//     host: process.env.SMTP_HOST || "smtp.gmail.com",
//     port: Number(process.env.SMTP_PORT) || 587,
//     secure: false, // true for 465, false for other ports
//     auth: {
//         user: process.env.SMTP_USER, // your email
//         pass: process.env.SMTP_PASS, // your password / app password
//     },
// });

// console.log("SMTP_USER:", process.env.SMTP_USER);
// console.log("SMTP_PASS length:", process.env.SMTP_PASS?.length);


export const mailer = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // 🔥 MUST be true for 465
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // Gmail App Password
    },
    connectionTimeout: 10000,
});

// Optional: test connection
mailer.verify((err, success) => {
    if (err) {
        console.error("Mailer connection error:", err);
    } else {
        console.log("Mailer is ready to send messages ✅");
    }
});
