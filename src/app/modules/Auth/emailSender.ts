import nodemailer from "nodemailer";
import config from "../../../config";

const emailSender = async (subject: string, email: string, html: string) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: "nicola.realtor@gmail.com",
      pass: "acxt fxrx adls adgj",
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  const info = await transporter.sendMail({
    from: 'info@expatglobalgroup.com',
    to: email,
    subject: `${subject}`,
    html,
  });

};

//dshfkshadfmasdf

export default emailSender;
