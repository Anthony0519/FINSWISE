import nodemailer from "nodemailer";
import dotenv from "dotenv";
import mailInterface from "../types/email.types";
import config from "../config/config";
dotenv.config();



export default class mailSender {
  private static instance: mailSender
  private transporter!: nodemailer.Transporter;

  static getInstance() {
    if (!mailSender.instance) {
      mailSender.instance = new mailSender()
    }
    return mailSender.instance
  };
  async createConnection() {
    this.transporter = nodemailer.createTransport({
      service: config.email.smtp.host,
      secure: false,
      auth: {
        user: config.email.smtp.auth.user,
        pass: config.email.smtp.auth.pass
      }
  });
    try {
      await this.transporter.verify();
      // console.log("MailSender connection established successfully.");
    } catch (error) {
      // console.error("Error establishing MailSender connection:", error);
    }
  };
  async mail(Option: mailInterface) {
    const mailOption = {
      from: {
        name: config.email.from,
        address: config.email.smtp.auth.user
      },
      to: Option.email,
      subject: Option.subject,
      text: Option.message,
      html: Option.html
    }
    // console.log(mailOption);
    await this.transporter.sendMail(mailOption);

  }
  getTransporter() {
    return this.transporter;
  }
};
