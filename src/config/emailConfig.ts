import * as dotenv from 'dotenv';

dotenv.config();

export const emailConfig = {
  helpDeskAddress: process.env.HELPDESK_EMAIL_ADDRESS,
  doNotReplyAddress: process.env.DO_NOT_REPLY_EMAIL_ADDRESS || `do-not-reply@${process.env.DOMAIN}`,
}
