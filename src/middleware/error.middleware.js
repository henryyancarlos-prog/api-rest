export const errorMiddleware = (err, req, res, next) => {
    console.error("❌ Error detectado internamente:", err.stack);

    // Si es un error de formato JSON en el body de la petición
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ 
            success: false, 
            message: "El cuerpo JSON enviado está mal formado o es inválido." 
        });
    }

    // Respuesta por defecto ante cualquier error inesperado del servidor
    res.status(500).json({
        success: false,
        message: "Ocurrió un error interno en el servidor.",
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
};