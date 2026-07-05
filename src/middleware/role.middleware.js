export const roleMiddleware = (rolesPermitidos) => {
    return (req, res, next) => {
        // 1. Verificar si el usuario ya pasó por el authMiddleware y está en la petición
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                message: "No autenticado. Token ausente o inválido." 
            });
        }

        // 2. Comprobar si el rol del usuario coincide con los permitidos
        if (!rolesPermitidos.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false, 
                message: "Acceso denegado. No tienes los permisos necesarios para realizar esta acción." 
            });
        }

        next();
    };
};