// api/_solapi.js
// Sends a KakaoTalk alimtalk notification via Solapi when a booking is confirmed.
const SolapiMessageService = require('solapi').default;

function buildService() {
  const requiredVars = ['SOLAPI_API_KEY', 'SOLAPI_API_SECRET', 'SOLAPI_PFID', 'SOLAPI_TEMPLATE_ID', 'SOLAPI_SENDER'];
  for (const key of requiredVars) {
    if (!process.env[key]) {
      throw new Error(`Missing required env var: ${key}`);
    }
  }
  return new SolapiMessageService(
    process.env.SOLAPI_API_KEY,
    process.env.SOLAPI_API_SECRET
  );
}

async function sendAlimtalk(data) {
  const service = buildService();
  await service.send({
    to: data.phone,
    from: process.env.SOLAPI_SENDER,
    kakaoOptions: {
      pfId: process.env.SOLAPI_PFID,
      templateId: process.env.SOLAPI_TEMPLATE_ID,
      variables: {
        '#{이름}': data.name,
        '#{예약번호}': data.reservationId,
        '#{체크인}': data.checkIn,
        '#{체크아웃}': data.checkOut,
        '#{객실타입}': data.roomType,
        '#{인원}': String(data.guests),
      },
    },
  });
}

module.exports = { sendAlimtalk };
