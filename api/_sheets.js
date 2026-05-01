// api/_sheets.js
const { google } = require('googleapis');

function getAuth() {
  const keyJson = Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_KEY, 'base64').toString('utf-8');
  const key = JSON.parse(keyJson);
  return new google.auth.GoogleAuth({
    credentials: key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function appendBooking(data) {
  const auth = await getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: 'Sheet1!A:I',
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        data.reservationId,
        data.name,
        data.phone,
        data.checkIn,
        data.checkOut,
        data.roomType,
        data.guests,
        data.specialRequest,
        data.submittedAt,
      ]],
    },
  });
}

module.exports = { appendBooking };
