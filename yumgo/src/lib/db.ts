import mongoose from "mongoose";
const mongdbUrl = process.env.MONGODB_URL;
if (!mongdbUrl) {
    throw new Error("db error");
}
let cached = global.mongoose;
if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

const connectDb = async () => {
    if (cached.conn) {
        return cached.conn;
    }
    if (!cached.promise) {
        cached.promise = mongoose.connect(mongdbUrl).then((conn) => conn.connection);
    }
    try {
        const conn = await cached.promise;
        return conn;
    } catch (error) {
        console.log(error);
    }
};

export default connectDb;
