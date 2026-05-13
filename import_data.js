const fs = require('fs');
const readline = require('readline');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI;
const dbName = 'warehouse_db';
const collectionName = 'shipments';

const importData = async () => {
    const client = new MongoClient(uri);

    try {
        console.log("Connecting to MongoDB...");
        await client.connect();
        
        const db = client.db(dbName);
        const collection = db.collection(collectionName);

        // Hapus data lama supaya tidak dobel dan salah format
        console.log("Dropping old collection...");
        await collection.deleteMany({});

        const fileStream = fs.createReadStream('Warehouse Data.csv');
        const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

        const documents = [];
        let isHeader = true;

        for await (const line of rl) {
            if (!line.trim()) continue;
            const values = line.split(',');

            if (isHeader) {
                isHeader = false;
            } else {
                // Map the CSV values to the exact camelCase keys expected by app.js
                const doc = {
                    id: parseInt(values[0].trim()),
                    warehouseBlock: values[1].trim(),
                    modeOfShipment: values[2].trim(),
                    costOfProduct: parseInt(values[3].trim()) || 0,
                    weightGms: parseInt(values[4].trim()) || 0,
                    reachedOnTime: parseInt(values[5].trim()) || 0
                };
                documents.push(doc);
            }
        }

        if (documents.length > 0) {
            console.log(`Inserting ${documents.length} records with correct camelCase keys...`);
            await collection.insertMany(documents);
            console.log("✅ Import successful!");
        }

    } catch (err) {
        console.error("Error:", err);
    } finally {
        await client.close();
    }
};

importData();
