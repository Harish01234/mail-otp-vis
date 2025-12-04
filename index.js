import express from 'express';
import dotenv from "dotenv";
import nodemailer from 'nodemailer';
import cors from "cors";

dotenv.config();

const app = express();
app.use(express.json());

// CORS
app.use(cors({
    origin: "*",
    methods: ["POST", "GET", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type"]
}));

// Validate env variables
if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error("❌ Missing SMTP environment variables. Check your .env file.");
    process.exit(1);
}

// Nodemailer transporter
let transporter;
try {
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },
        tls: {
            rejectUnauthorized: false
        }
    });
} catch (err) {
    console.error("❌ Failed to initialize Nodemailer transporter:", err.message);
    process.exit(1);
}

// POST endpoint with try-catch
app.post('/send-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;

        // Validate email
        if (!email || !email.includes('@') || !email.includes('.')) {
            return res.status(400).json({ message: 'Invalid email address. Please provide a valid email.' });
        }

        // Validate OTP
        if (!otp || isNaN(otp) || otp.length !== 6) {
            return res.status(400).json({ message: 'Invalid OTP. Please provide a valid 6-digit OTP.' });
        }

        const mailOptions = {
            from: process.env.SMTP_USER,
            to: email,
            subject: 'Your SkilledGELMS OTP Code ✔',
            text: `Your OTP code is: ${otp}. It is valid for 10 minutes. Do not share it with anyone.`,
            html: `
            <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
              <div style="max-width: 480px; margin: auto; background: white; border-radius: 10px; padding: 25px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 20px;">
                  <h2 style="color: #0a66c2; margin: 0;">Skilledgelms</h2>
                  <p style="color: #555; margin-top: 5px; font-size: 14px;">Secure Verification</p>
                </div>
                <p style="font-size: 16px; color: #333;">Hello,</p>
                <p style="font-size: 16px; color: #333;">Your One-Time Password (OTP) for verification is:</p>
                <div style="text-align: center; margin: 25px 0;">
                  <div style="
                    display: inline-block;
                    padding: 12px 25px;
                    background: #0a66c2;
                    color: white;
                    font-size: 24px;
                    letter-spacing: 4px;
                    border-radius: 8px;
                    font-weight: bold;
                  ">${otp}</div>
                </div>
                <p style="font-size: 15px; color: #555;">
                  This OTP is valid for the next <strong>60 seconds</strong>.
                  For security reasons, please do not share this code with anyone.
                </p>
                <p style="font-size: 14px; color: #777;">
                  If you did not request this verification, please ignore this email.
                </p>
                <div style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 15px; text-align: center;">
                  <p style="font-size: 13px; color: #999;">© ${new Date().getFullYear()} Skilledgelms · All Rights Reserved</p>
                </div>
              </div>
            </div>`
        };

        // Send email inside try
        const info = await transporter.sendMail(mailOptions);

        console.log('Email sent:', info.response);

        return res.status(200).json({
            message: 'OTP sent successfully!',
            otpStatus: `Email sent to ${email} successfully.`,
            mailInfo: info.response
        });

    } catch (error) {
        console.error("❌ Error sending OTP:", error.message);

        return res.status(500).json({
            message: 'Error sending OTP. Please try again later.',
            error: error.message
        });
    }
});

const PORT = process.env.PORT || 3000;

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

export default app;