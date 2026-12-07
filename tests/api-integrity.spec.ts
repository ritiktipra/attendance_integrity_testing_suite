import { test, expect } from '@playwright/test';

/**
 * Tests target the real FastAPI backend. Negative tests use deliberately
 * invalid identifiers and do not create or modify database records.
 */
test.describe('SmartPresence API – smoke and integrity checks', () => {
  test('API root is reachable', async ({ request }) => {
    const response = await request.get('/');
    expect(response.status()).toBe(200);
    await expect(response).toBeOK();
    expect(await response.json()).toEqual({ message: 'College Attendance Website' });
  });

  test('unknown OTP is rejected by the OTP lookup endpoint', async ({ request }) => {
    const response = await request.get('/student/check-otp/QA-INVALID-OTP');
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ detail: 'Invalid OTP' });
  });

  test('unknown student cannot retrieve a profile', async ({ request }) => {
    const response = await request.get('/student/profile/999999');
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ detail: 'Student not found' });
  });

  test('invalid student credentials are rejected', async ({ request }) => {
    const response = await request.post('/login/student', {
      data: { roll_no: '999999', dob: '1900-01-01' }
    });
    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ detail: 'Invalid credentials' });
  });

  test('unknown teacher cannot retrieve attendance', async ({ request }) => {
    const response = await request.get('/teacher/view-attendance/999999');
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ detail: 'Teacher not found' });
  });

  test('invalid course/branch combination is rejected when generating an OTP', async ({ request }) => {
    const response = await request.post('/teacher/generate-otp', {
      data: {
        employee_id: '999999', course: 'INVALID', branch: 'INVALID',
        semester: '1', subject: 'Not a subject', duration_minutes: 5,
        lat: 30.75, lng: 76.78, mode: 'OTP'
      }
    });
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({ detail: 'Invalid subject for given course/branch/semester' });
  });

  test('unknown branch is rejected by subject catalogue', async ({ request }) => {
    const response = await request.get('/teacher/subjects/NOT_A_BRANCH/1');
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ detail: 'Branch not found' });
  });

  test('attendance submission with an unknown student is rejected', async ({ request }) => {
    const response = await request.post('/student/markAttendance', {
      data: {
        roll_no: '999999', otp: 'QA-INVALID-OTP', subject: 'Data Structures',
        visitorId: 'qa-test-device', lat: 30.75, lng: 76.78
      }
    });
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ detail: 'Student not found' });
  });
});

test.describe('Optional checks against explicitly configured test accounts', () => {
  const roll = process.env.TEST_STUDENT_ROLL;
  const dob = process.env.TEST_STUDENT_DOB;
  const teacherId = process.env.TEST_TEACHER_ID;
  const teacherDob = process.env.TEST_TEACHER_DOB;

  test('known student can log in', async ({ request }) => {
    test.skip(!roll || !dob, 'Set TEST_STUDENT_ROLL and TEST_STUDENT_DOB in .env to enable.');
    const response = await request.post('/login/student', { data: { roll_no: roll, dob } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ message: 'Login successful', roll_no: roll });
  });

  test('known teacher can log in', async ({ request }) => {
    test.skip(!teacherId || !teacherDob, 'Set TEST_TEACHER_ID and TEST_TEACHER_DOB in .env to enable.');
    const response = await request.post('/login/teacher', { data: { employee_id: teacherId, dob: teacherDob } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ message: 'Login successful', employee_id: teacherId });
  });
});
