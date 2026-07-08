// exports.handler = async function (event) {
//   if (event.httpMethod !== "POST") {
//     return { statusCode: 405, body: "Method Not Allowed" };
//   }

//   const API_KEY = process.env.ANTHROPIC_API_KEY;
//   if (!API_KEY) {
//     return {
//       statusCode: 500,
//       body: JSON.stringify({ error: "API key not configured" }),
//     };
//   }

//   try {
//     const body = JSON.parse(event.body);

//     const response = await fetch("https://api.anthropic.com/v1/messages", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "x-api-key": API_KEY,
//         "anthropic-version": "2023-06-01",
//       },
//       body: JSON.stringify(body),
//     });

//     const data = await response.json();

//     return {
//       statusCode: response.status,
//       headers: {
//         "Content-Type": "application/json",
//         "Access-Control-Allow-Origin": "*",
//       },
//       body: JSON.stringify(data),
//     };
//   } catch (err) {
//     return {
//       statusCode: 500,
//       body: JSON.stringify({ error: err.message }),
//     };
//   }
// };











export const maxDuration = 60;

export default async function handler(req, res) {
  // السماح بطلبات CORS إذا احتجتها
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  const API_KEY = process.env.ANTHROPIC_API_KEY;

  if (!API_KEY) {
    return res.status(500).json({
      error: "ANTHROPIC_API_KEY is not configured",
    });
  }

  try {
    const body =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();

    // اطبع الاستجابة في Logs الخاصة بـ Vercel
    console.log("Anthropic status:", response.status);
    console.log("Anthropic response:", text);

    try {
      const json = JSON.parse(text);
      return res.status(response.status).json(json);
    } catch {
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: err.message,
      stack:
        process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }
}