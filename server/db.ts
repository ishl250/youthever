import mongoose from 'mongoose';

export async function connectDatabase(): Promise<void> {
  const configuredUri = process.env.MONGODB_URI?.trim();
  const uri = configuredUri || 'mongodb://127.0.0.1:27017/yetf';

  if (!configuredUri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI must be configured in production');
    }
    console.warn('MONGODB_URI not set. Falling back to local MongoDB at mongodb://127.0.0.1:27017/yetf');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
    maxPoolSize: 20,
  });

  console.log(`MongoDB connected to database "${mongoose.connection.name}"`);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
