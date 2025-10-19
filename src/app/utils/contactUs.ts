import nodemailer from "nodemailer";


const contactUsEmail = async (
  subject: string,
  toEmail: string,
  html: string,
) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: 'nicola.realtor@gmail.com',
      pass: 'acxt fxrx adls adgj',
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  const info = await transporter.sendMail({
    from: 'nicola.realtor@gmail.com',
    to: toEmail,
    subject: `${subject}`,
    html,
  });
  // console.log(info);
  // console.log("Message sent: %s", info.messageId); 
};

export default contactUsEmail;