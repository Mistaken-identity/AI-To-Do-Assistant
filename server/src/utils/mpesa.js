const axios = require('axios');

/**
 * M-Pesa Daraja API integration utilities.
 * Supports both sandbox and production environments.
 */

const getBaseUrl = () => {
  return process.env.MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
};

/**
 * Get OAuth access token from Safaricom
 */
const getAccessToken = async () => {
  const url = `${getBaseUrl()}/oauth/v1/generate?grant_type=client_credentials`;
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString('base64');

  const response = await axios.get(url, {
    headers: { Authorization: `Basic ${auth}` },
  });

  return response.data.access_token;
};

/**
 * Generate the STK Push password
 */
const generatePassword = (timestamp) => {
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
};

/**
 * Format phone number to 254XXXXXXXXX format
 */
const formatPhoneNumber = (phone) => {
  let formatted = phone.replace(/\s+/g, '').replace(/[^0-9]/g, '');

  if (formatted.startsWith('0')) {
    formatted = '254' + formatted.substring(1);
  } else if (formatted.startsWith('+254')) {
    formatted = formatted.substring(1);
  } else if (!formatted.startsWith('254')) {
    formatted = '254' + formatted;
  }

  return formatted;
};

/**
 * Initiate STK Push to customer's phone
 */
const initiateSTKPush = async ({ phoneNumber, amount, accountReference, description }) => {
  const accessToken = await getAccessToken();
  const timestamp = new Date()
    .toISOString()
    .replace(/[-T:.Z]/g, '')
    .substring(0, 14);
  const password = generatePassword(timestamp);

  const url = `${getBaseUrl()}/mpesa/stkpush/v1/processrequest`;

  const payload = {
    BusinessShortCode: process.env.MPESA_SHORTCODE,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: amount,
    PartyA: formatPhoneNumber(phoneNumber),
    PartyB: process.env.MPESA_SHORTCODE,
    PhoneNumber: formatPhoneNumber(phoneNumber),
    CallBackURL: process.env.MPESA_CALLBACK_URL,
    AccountReference: accountReference || 'NyumbaSignup',
    TransactionDesc: description || 'Landlord Signup Fee',
  };

  const response = await axios.post(url, payload, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  return response.data;
};

module.exports = { getAccessToken, initiateSTKPush, formatPhoneNumber };
