import { MongoClient } from 'mongodb';
import 'dotenv/config';

let client;
let db;

async function connectToMongoDB() {
  try {
    const uri = `mongodb+srv://${process.env.MONGO_USERNAME}:${process.env.MONGO_PASSWORD}@${process.env.MONGO_URL}`;
    console.log('Connecting to MongoDB with URI:', uri);
    client = new MongoClient(uri);
    await client.connect();
    db = client.db('veyu');
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}

function getCurrentDateKey() {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${day}${month}${year}`;
}

async function checkDailyLimit() {
  try {
    const dateKey = getCurrentDateKey();
    const collection = db.collection('image_count_data');

    const document = await collection.findOne({ _id: dateKey });

    if (!document) {
      return { allowed: true, count: 0 };
    }

    if (document.count >= 20) {
      return { allowed: false, count: document.count };
    }

    return { allowed: true, count: document.count };
  } catch (error) {
    console.error('Error checking daily limit:', error);
    throw error;
  }
}

async function incrementImageCount() {
  try {
    const dateKey = getCurrentDateKey();
    const collection = db.collection('image_count_data');

    await collection.updateOne(
      { _id: dateKey },
      { $inc: { count: 1 } },
      { upsert: true }
    );

    const updatedDoc = await collection.findOne({ _id: dateKey });
    return { success: true, count: updatedDoc.count };
  } catch (error) {
    console.error('Error incrementing image count:', error);
    throw error;
  }
}

async function closeMongoDB() {
  if (client) {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

export { connectToMongoDB, checkDailyLimit, incrementImageCount, closeMongoDB };