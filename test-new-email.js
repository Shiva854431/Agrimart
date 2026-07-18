import dotenv from 'dotenv';
import { sendOTPEmail } from './helpers/emailHelper.js';

dotenv.config();

const testNewEmail = async () => {
  try {
    console.log('Testing new email system...');
    const result = await sendOTPEmail('test@example.com', '123456');
    console.log('Result:', result);
  } catch (error) {
    console.error('Test failed:', error);
  }
};

testNewEmail();
