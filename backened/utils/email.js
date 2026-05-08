const nodemailer = require("nodemailer");

const sendEmail = async (to, subject, text) => {
  let testAccount = await nodemailer.createTestAccount();

  let transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });

  let info = await transporter.sendMail({
    from: '"Grievance System" <test@test.com>',
    to,
    subject,
    text
  });

  console.log("Email Preview:", nodemailer.getTestMessageUrl(info));
};

module.exports = sendEmail;