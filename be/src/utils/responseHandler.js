function successResponse(res, data, message = 'Operación exitosa', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
}

function errorResponse(res, message, statusCode = 400, errors = null) {
  const response = {
    success: false,
    error: message
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
}

function createdResponse(res, data, message = 'Recurso creado exitosamente') {
  return successResponse(res, data, message, 201);
}

function notFoundResponse(res, message = 'Recurso no encontrado') {
  return errorResponse(res, message, 404);
}


function unauthorizedResponse(res, message = 'No autorizado') {
  return errorResponse(res, message, 401);
}

function forbiddenResponse(res, message = 'Acceso prohibido') {
  return errorResponse(res, message, 403);
}

module.exports = {
  successResponse,
  errorResponse,
  createdResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse
};