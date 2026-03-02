const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;

const handler = async (event) => {
  if (!uri) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "MONGODB_URI is not defined in environment variables" }),
    };
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    const database = client.db("blockblast");
    const scores = database.collection("leaderboard");

    const topScores = await scores
      .find({})
      .sort({ score: -1 })
      .limit(20)
      .toArray();

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET",
      },
      body: JSON.stringify(topScores),
    };
  } catch (error) {
    console.error("Database Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to fetch scores" }),
    };
  } finally {
    // Tutup koneksi setelah selesai
    await client.close();
  }
};

module.exports = { handler };