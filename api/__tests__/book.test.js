// api/__tests__/book.test.js
const handler = require('../book');

jest.mock('../_sheets', () => ({ appendBooking: jest.fn() }));
jest.mock('../_solapi', () => ({ sendAlimtalk: jest.fn() }));

const { appendBooking } = require('../_sheets');
const { sendAlimtalk } = require('../_solapi');

function makeReq(body, method = 'POST') {
  return { method, body };
}

function makeRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

const validBody = {
  name: '홍길동',
  phone: '01012345678',
  checkIn: '2026-06-01',
  checkOut: '2026-06-03',
  roomType: 'Suite',
  guests: 2,
  specialRequest: '',
};

beforeEach(() => jest.clearAllMocks());

test('GET 요청에 405 반환', async () => {
  const res = makeRes();
  await handler(makeReq({}, 'GET'), res);
  expect(res.status).toHaveBeenCalledWith(405);
});

test('필수 필드 누락 시 400 반환', async () => {
  const res = makeRes();
  await handler(makeReq({ ...validBody, name: undefined }), res);
  expect(res.status).toHaveBeenCalledWith(400);
});

test('잘못된 전화번호 형식 시 400 반환', async () => {
  const res = makeRes();
  await handler(makeReq({ ...validBody, phone: '12345' }), res);
  expect(res.status).toHaveBeenCalledWith(400);
});

test('정상 요청 시 200과 예약번호 반환', async () => {
  appendBooking.mockResolvedValue();
  sendAlimtalk.mockResolvedValue();
  const res = makeRes();
  await handler(makeReq(validBody), res);
  expect(res.status).toHaveBeenCalledWith(200);
  expect(res.json).toHaveBeenCalledWith(
    expect.objectContaining({
      success: true,
      reservationId: expect.stringMatching(/^HR-\d{8}-\d{4}$/),
    })
  );
});

test('Sheets 실패 시 500 반환', async () => {
  appendBooking.mockRejectedValue(new Error('sheets error'));
  const res = makeRes();
  await handler(makeReq(validBody), res);
  expect(res.status).toHaveBeenCalledWith(500);
});

test('Solapi 실패해도 200 반환 (비치명적)', async () => {
  appendBooking.mockResolvedValue();
  sendAlimtalk.mockRejectedValue(new Error('solapi error'));
  const res = makeRes();
  await handler(makeReq(validBody), res);
  expect(res.status).toHaveBeenCalledWith(200);
});

test('체크아웃이 체크인보다 빠를 때 400 반환', async () => {
  const res = makeRes();
  await handler(makeReq({ ...validBody, checkIn: '2026-06-05', checkOut: '2026-06-01' }), res);
  expect(res.status).toHaveBeenCalledWith(400);
});

test('인원 수가 범위를 벗어날 때 400 반환', async () => {
  const res = makeRes();
  await handler(makeReq({ ...validBody, guests: 11 }), res);
  expect(res.status).toHaveBeenCalledWith(400);
});
