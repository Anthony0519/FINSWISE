import mailGenerator from "../utils/mailgenerator.utils";
import mailSender from "../middleware/emailservice.middleware";
import config from "../config/config";
import { IUser } from "../models/user.model";

class EmailService {
    constructor() { }

    static sendVerificationMail(user: IUser , verificationLink: string) {
        const emailContent = {
            body: {
                name: user.name.split(" ")[0],
                intro: `Welcome to <strong>FinWise</strong>! 🎉<br><br>
                  We're excited to have you onboard. To get started, please verify your email address by clicking the button below.`,
                action: {
                  instructions: 'Click the button below to verify your email:',
                  button: {
                    color: '#2F80ED',
                    text: 'Verify Email',
                    link: verificationLink,
                  },
                },
                outro: "If you have any questions or need help, feel free to reply to this email. We're here for you.",
              },
        };

        const emailBody = mailGenerator.generate(emailContent);
        const emailText = mailGenerator.generatePlaintext(emailContent);

        const mailService = new mailSender();
        mailService.createConnection();
        mailService.mail({
            from: {
                address: config.email.smtp.auth.user
            },
            email: user.email,
            subject: "Kindly verify!",
            message: emailText,
            html: emailBody
        });
    }

}
export default EmailService