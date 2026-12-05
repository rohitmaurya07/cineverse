import mongoose from 'mongoose';
import { config } from '../config/env.js';

let isConnected = false;

export async function connectDatabase() {
  if (isConnected) return true;

  try {
    await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('MongoDB connected');
    return true;
  } catch (error) {
    console.warn('MongoDB connection warning:', error.message);
    return false;
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
