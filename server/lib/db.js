import mongoose from 'mongoose';

// Strip $-operators and dotted keys out of query filters so request
// values can never turn into `{ $ne: null }` style lookups.
mongoose.set('sanitizeFilter', true);
mongoose.set('strictQuery', true);

// Serverless instances get reused between requests, so keep one
// connection promise around instead of reconnecting every call.
let pending = null;

export function connectDb() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection);
  if (pending) return pending;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');

  pending = mongoose
    .connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
    .then((m) => m.connection)
    .catch((err) => {
      pending = null;
      throw err;
    });
  return pending;
}
