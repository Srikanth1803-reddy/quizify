import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.error('MongoDB Error: MONGO_URI is not set in server/.env.');
    console.error(
      'Set MONGO_URI to your MongoDB Atlas connection string (mongodb+srv://...) or a local MongoDB instance.'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log(
      `MongoDB Connected: ${conn.connection.host} (db: ${conn.connection.name})`
    );
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    if (mongoUri.startsWith('mongodb+srv://')) {
      console.error(
        'Atlas checklist: (1) Verify username/password in MONGO_URI, (2) URL-encode special password characters, (3) Allow your IP in Atlas Network Access.'
      );
    }
    process.exit(1);
  }
};

export default connectDB;
