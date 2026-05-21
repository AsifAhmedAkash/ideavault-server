const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("IdeaVault Server Running");
});

const client = new MongoClient(process.env.MONGODB_URI, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function run() {
    try {

        // Connect MongoDB
        await client.connect();

        console.log("Connected to MongoDB");

        // Database
        const db = client.db("ideavault");

        // Collections
        const ideaCollection = db.collection("idea");
        const interactionCollection = db.collection("interactions");

        // =========================
        // IDEA ROUTES
        // =========================

        // Get all ideas
        app.get("/ideas", async (req, res) => {
            const result = await ideaCollection.find().toArray();
            res.json(result);
        });

        // Get single idea
        app.get("/ideas/:id", async (req, res) => {
            try {
                const id = req.params.id;

                const result = await ideaCollection.findOne({
                    _id: new ObjectId(id),
                });

                res.json(result);
            } catch (error) {
                res.status(500).json({
                    message: "Invalid ID",
                });
            }
        });

        // Create new idea
        app.post("/ideas", async (req, res) => {
            try {
                const ideaData = req.body;

                const result = await ideaCollection.insertOne(ideaData);

                res.json(result);
            } catch (error) {
                res.status(500).json({
                    message: "Failed to create idea",
                });
            }
        });

        // Update idea
        app.patch("/ideas/:id", async (req, res) => {
            try {
                const id = req.params.id;
                const updatedData = req.body;

                const result = await ideaCollection.updateOne(
                    {
                        _id: new ObjectId(id),
                    },
                    {
                        $set: updatedData,
                    }
                );

                res.json(result);
            } catch (error) {
                res.status(500).json({
                    message: "Failed to update idea",
                });
            }
        });

        // Delete idea
        app.delete("/ideas/:id", async (req, res) => {
            try {
                const id = req.params.id;

                const result = await ideaCollection.deleteOne({
                    _id: new ObjectId(id),
                });

                res.json(result);
            } catch (error) {
                res.status(500).json({
                    message: "Failed to delete idea",
                });
            }
        });

        // =========================
        // INTERACTION ROUTES
        // =========================

        // Create interaction
        app.post("/interactions", async (req, res) => {
            try {
                const interactionData = req.body;

                const result = await interactionCollection.insertOne(
                    interactionData
                );

                res.json(result);
            } catch (error) {
                res.status(500).json({
                    message: "Failed to create interaction",
                });
            }
        });

        // Get interactions
        app.get("/interactions", async (req, res) => {
            try {
                const result = await interactionCollection
                    .find()
                    .toArray();

                res.json(result);
            } catch (error) {
                res.status(500).json({
                    message: "Failed to fetch interactions",
                });
            }
        });

    } catch (error) {
        console.log(error);
    }
}

run();

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});