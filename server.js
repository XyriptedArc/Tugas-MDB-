const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
app.use(cors()); // Allow all origins for debugging
app.use(express.json());

// Load URI dan nama database
const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

const dbName = 'warehouse_db';
const collectionName = 'shipments';

let db, collection;

// Koneksi ke database
async function connectDB() {
    try {
        await client.connect();
        db = client.db(dbName);
        collection = db.collection(collectionName);
        console.log('✅ Connected to MongoDB Atlas');
    } catch (err) {
        console.error('❌ MongoDB connection error:', err);
    }
}
connectDB();

// -----------------------------------------------------
// API ROUTES UNTUK CRUD
// -----------------------------------------------------

// 1. GET (Baca semua data)
app.get('/api/shipments', async (req, res) => {
    console.log('📢 Request received: GET /api/shipments');
    try {
        const data = await collection.find({}).toArray();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. POST (Tambah data baru)
app.post('/api/shipments', async (req, res) => {
    try {
        const newData = req.body;
        const result = await collection.insertOne(newData);
        res.json({ _id: result.insertedId, ...newData });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. PUT (Update data)
app.put('/api/shipments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        let query;
        if (id.length === 24) {
            query = { _id: new ObjectId(id) };
        } else {
            query = { id: Number(id) };
        }
        
        delete updates._id;

        const result = await collection.findOneAndUpdate(
            query,
            { $set: updates },
            { returnDocument: 'after' }
        );
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. DELETE (Hapus data)
app.delete('/api/shipments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        let query;
        if (id.length === 24) {
            query = { _id: new ObjectId(id) };
        } else {
            query = { id: Number(id) };
        }

        const result = await collection.deleteOne(query);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Jalankan Server
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
