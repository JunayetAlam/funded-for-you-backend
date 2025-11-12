import { env } from "@/env";
import nodemailer from "nodemailer";

export const sendEmail = async (
  to: string,
  body: { html: string; subject: string }
) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: env.MAIL_USER,
        pass: env.MAIL_PASS,
      },
    });
    const result = await transporter.sendMail({
      from: env.MAIL_USER,
      to,
      subject: body.subject,
      text: "",
      html: body.html,
    });
    console.log(result);
  } catch (error) {}
};
