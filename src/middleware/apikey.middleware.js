export const apikeyMiddleware = (req, res, next) => {
    
  const apiKeyHeader = req.headers['apikey'] || req.headers['api-key'];

  //console.log("---DIAGNOSTICO DE API KEY ---")
  //console.log("Recibido desde HTTPie:", apiKeyHeader)
  //console.log("Guardado en el .env: ", process.env.APIKEY)

  if (!apiKeyHeader || apiKeyHeader !== process.env.APIKEY) {
    return res.status(401).json({
      message: "Unauthorized: Invalid API Key"
    });
  }

  next();
};
