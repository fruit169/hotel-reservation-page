// api/_sheets.js
// Appends a booking row to Google Sheets.
// Column order: 예약번호 | 이름 | 연락처 | 체크인 | 체크아웃 | 객실타입 | 인원 | 특별요청 | 제출일시
const { google } = require('googleapis');

function getAuth() {
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    throw new Error('Missing required env var: GOOGLE_SERVICE_ACCOUNT_KEY');
  }
  if (!process.env.GOOGLE_SHEET_ID) {
    throw new Error('Missing required env var: GOOGLE_SHEET_ID');
  }
  let key;
  try {
    const keyJson = Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_KEY, 'base64').toString('utf-8');
    key = JSON.parse(keyJson);
  } catch (err) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY is not valid base64-encoded JSON: ' + err.message);
  }
  return new google.auth.GoogleAuth({
    credentials: key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function appendBooking(data) {
  const auth = getAuth();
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
        Number(data.guests),
        data.specialRequest ?? '',
        data.submittedAt,
      ]],
    },
  });
}

module.exports = { appendBooking };
