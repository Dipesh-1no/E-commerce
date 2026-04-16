const QRCode = require('qrcode');

/**
 * Generate UPI payment QR code as Base64 data URL
 * @param {number} amount - Payment amount in INR
 * @param {string} orderNumber - Order reference number
 * @param {string} customerName - Customer name for reference
 * @returns {Promise<{qrDataUrl: string, upiLink: string}>}
 */
const generateUPIQRCode = async (amount, orderNumber, customerName = 'Customer') => {
  const upiId = process.env.UPI_ID || 'luxestore@upi';
  const merchantName = process.env.UPI_MERCHANT_NAME || 'LUXE Store';

  // UPI deep link format
  const upiLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(merchantName)}&am=${amount}&cu=INR&tn=Order-${orderNumber}`;

  try {
    const qrDataUrl = await QRCode.toDataURL(upiLink, {
      width: 400,
      margin: 2,
      color: {
        dark: '#1a1a2e',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });

    return { qrDataUrl, upiLink };
  } catch (error) {
    console.error('QR Code generation failed:', error.message);
    throw new Error('Failed to generate payment QR code');
  }
};

module.exports = { generateUPIQRCode };
