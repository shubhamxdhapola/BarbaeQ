import { Worker } from 'bullmq';
import { redisConnection } from '../config/redis.js';
import { sendOtpEmail, sendPasswordResetOtpEmail, sendWelcomeEmail } from '../services/email.service.js';

if (!redisConnection) {
  console.error('REDIS_URL is not configured. Email worker cannot start.');
  process.exit(1);
}

const emailWorker = new Worker(
  'email-queue',
  async (job) => {
    console.log(`Processing job: ${job.id}`);

    switch (job.name) {
      case 'welcome-email':
        return await sendWelcomeEmail(job.data);

      case 'otp-email':
        return await sendOtpEmail(job.data);

      case 'password-reset-otp-email':
        return await sendPasswordResetOtpEmail(job.data);

      default:
        throw new Error(`Unknown email job: ${job.name}`);
    }
  },
  {
    connection: redisConnection,
    concurrency: 5,
  }
);

emailWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

emailWorker.on('failed', (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

emailWorker.on('error', (error) => {
  console.error('Worker error:', error);
});

console.log('Email worker started');
