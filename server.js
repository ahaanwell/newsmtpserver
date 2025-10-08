require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require("cors");

const app = express();
const port = 8081;

// Middleware
const corsOptions = {
    origin: "*",
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
};

app.use(cors(corsOptions));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// SMTP Transporter
let transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_PORT == 465,
    pool: true,
    maxConnections: 5,
    maxMessages: 10,
    auth: {
        user: process.env.SMTP_USER || "ahaanwell@gmail.com",
        pass: process.env.SMTP_PASS || "qwbnsavibnsvdwma"
    }
});

// Routes
app.get("/", (req, res) => {
    res.status(200).json({
        message: "SMTP server is running 🚀"
    });
});

app.post('/send-email', async (req, res) => {
    const { name, email, number, country_code, project_name, company_email } = req.body;

    if (!name || !email || !number) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    try {
        // ✅ Send to multiple admin emails
        const adminEmails = [
            company_email || 'info@mndigital.in',
            'tanjim11alam@gmail.com'
        ];

        const result = await transporter.sendMail({
            from: `"${name}" <m2ndigitalagency@gmail.com>`,
            to: adminEmails, // ✅ Multiple recipients
            subject: `New Enquiry from ${project_name}`,
            html: `
                <h4>
                    Name: ${name}<br>
                    Email: ${email}<br>
                    Mobile Number: ${number}<br>
                    Country Code: ${country_code}
                </h4>
            `,
            replyTo: email
        });

        res.status(200).json({
            success: true,
            message: "Processing your request, we will notify you shortly.",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Failed to send email",
            error: error.message
        });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
