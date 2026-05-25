const { getStore } = require("@netlify/blobs");

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  // Handle CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const store = getStore("multivers-mine");

  // GET — récupérer une valeur
  if (event.httpMethod === "GET") {
    const key = event.queryStringParameters?.key;
    if (!key) return { statusCode: 400, headers, body: JSON.stringify({ error: "key required" }) };
    try {
      const raw = await store.get(key);
      if (raw === null) return { statusCode: 200, headers, body: JSON.stringify({ data: null }) };
      const data = JSON.parse(raw);
      return { statusCode: 200, headers, body: JSON.stringify({ data }) };
    } catch (e) {
      return { statusCode: 200, headers, body: JSON.stringify({ data: null }) };
    }
  }

  // POST — sauvegarder une valeur
  if (event.httpMethod === "POST") {
    try {
      const { key, data } = JSON.parse(event.body || "{}");
      if (!key) return { statusCode: 400, headers, body: JSON.stringify({ error: "key required" }) };
      await store.set(key, JSON.stringify(data));
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    } catch (e) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
    }
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
};
