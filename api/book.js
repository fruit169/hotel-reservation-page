// api/book.js
const { appendBooking } = require('./_sheets');
const { sendAlimtalk } = require('./_solapi');

function generateReservationId() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `HR-${date}-${random}`;
}

function validateBody(body) {
  const required = ['name', 'phone', 'checkIn', 'checkOut', 'roomType', 'guests'];
  for (const field of required) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} 필드가 필요합니다.`;
    }
  }
  const digits = String(body.phone).replace(/-/g, '');
  if (!/^01[016789]\d{7,8}$/.test(digits)) {
    return '올바른 전화번호 형식이 아닙니다.';
  }
  if (body.checkIn >= body.checkOut) {
    return '체크아웃 날짜는 체크인 이후여야 합니다.';
  }
  const guestsNum = Number(body.guests);
  if (!Number.isInteger(guestsNum) || guestsNum < 1 || guestsNum > 10) {
    return '인원 수는 1~10 사이여야 합니다.';
  }
  return null;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const validationError = validateBody(req.body);
  if (validationError) {
    return res.status(400).json({ success: false, error: validationError });
  }

  const reservationId = generateReservationId();
  const submittedAt = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });

  const bookingData = {
    reservationId,
    name: req.body.name,
    phone: String(req.body.phone).replace(/-/g, ''),
    checkIn: req.body.checkIn,
    checkOut: req.body.checkOut,
    roomType: req.body.roomType,
    guests: req.body.guests,
    specialRequest: req.body.specialRequest ?? '',
    submittedAt,
  };

  try {
    await appendBooking(bookingData);
  } catch (err) {
    console.error('[Sheets] 기록 실패:', err.message);
    return res.status(500).json({ success: false, error: '예약 저장에 실패했습니다. 다시 시도해 주세요.' });
  }

  try {
    await sendAlimtalk(bookingData);
  } catch (err) {
    console.warn('[Solapi] 알림톡 발송 실패 (비치명적):', err.message);
  }

  return res.status(200).json({ success: true, reservationId });
};
