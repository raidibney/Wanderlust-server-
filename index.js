const cors = require("cors");
const dotenv = require("dotenv");
const express = require('express');
// Added ObjectId to the import below
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const dns = require("node:dns");

dotenv.config();
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const uri = process.env.MONGODB_URI;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server
    await client.connect();
    
    const db = client.db("wanderland");
    const destinationsCollection = db.collection("destinations");

   //get api to fetch all destinations
    app.get('/destinations', async (req, res) => {
      try {
        const cursor = destinationsCollection.find({});
        const destinations = await cursor.toArray();
        res.status(200).send(destinations);
      } catch (err) {
        res.status(500).send({ message: "Failed to fetch destinations", error: err });
      }
    });

    //post api to add a new destination
    app.post('/destinations', async (req, res) => {
      try {
        const destination = req.body;
        console.log("Adding destination:", destination);
        const result = await destinationsCollection.insertOne(destination);
        res.status(201).send(result);
      } catch (err) {
        res.status(500).send({ message: "Failed to insert destination", error: err });
      }
    });

    //details id api to fetch a single destination by id
    app.get('/destinations/:id', async (req, res) => {
       try {
         const {id} = req.params;
         const result = await destinationsCollection.findOne({ _id: new ObjectId(id) });
         res.json(result);
       } catch (err) {
         res.status(500).send({ message: "Invalid ID format or fetch failed", error: err });
       }
    });

    // Ping to confirm connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

  } catch (error) {
    console.error("MongoDB Connection Error:", error);
  }
}

run().catch(console.dir);

// Basic Health Check
app.get('/', (req, res) => {
  res.send('Wanderland Server is Running!')
})

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`)
});