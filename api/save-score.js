const { MongoClient } = require('mongodb');

exports.handler = async (event, context) => {
    if (event.httpMethod !== 'POST') {
        return { 
            statusCode: 405, 
            body: JSON.stringify({ error: 'Method Not Allowed' }) 
        };
    }

    const uri = process.env.MONGODB_URI;
    if (!uri) {
        return { 
            statusCode: 500, 
            body: JSON.stringify({ error: 'Database URI not configured' }) 
        };
    }

    const client = new MongoClient(uri);

    try {
        const data = JSON.parse(event.body);
        
        if (typeof data.score !== 'number') {
            return { 
                statusCode: 400, 
                body: JSON.stringify({ error: 'Invalid Score: Score must be a number' }) 
            };
        }

        await client.connect();
        const database = client.db('blockblast');
        const scores = database.collection('leaderboard');

        const doc = {
            name: data.name || 'Anonymous',
            score: data.score,
            date: new Date()
        };

        const result = await scores.insertOne(doc);

        return {
            statusCode: 200,
            headers: { 
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*" 
            },
            body: JSON.stringify({ message: "Score saved!", id: result.insertedId })
        };
    } catch (error) {
        console.error("Database Error:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    } finally {
        await client.close();
    }
};