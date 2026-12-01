const RequestUtil = {
  prepareListResponse(status, data, message) {
    if (Array.isArray(data)) {
      return {
        status: status,
        message: message,
        data: { count: data.length, rows: data },
      };
    }

    return {
      status: status,
      message: message,
      data: { count: 0, rows: [] },
    };
  },
  prepareListFromQueryResponse(status, data, message) {
    if (Array.isArray(data)) {
      return {
        status: status,
        message: message,
        data: { count: data.length, rows: data },
      };
    }

    return {
      status: status,
      message: message,
      data: { count: 0, rows: [] },
    };
  },
  prepareResponse(statusCode, message, data, pagination) {

    const statusTextMap = {
      200: 'SUCCESS',
      201: 'CREATED',
      204: 'NO_CONTENT',
      400: 'BAD_REQUEST',
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      404: 'NOT_FOUND',
      429: 'TOO_MANY_REQUESTS',
      500: 'INTERNAL_SERVER_ERROR',
      502: 'BAD_GATEWAY',
      503: 'SERVICE_UNAVAILABLE',
      504: 'GATEWAY_TIMEOUT',
      500: 'ERROR'
    };

    const response = {
      status: statusTextMap[statusCode] || 'UNKNOWN',
      statusCode: statusCode,
      message: message,
      meta: {
        "version": "1.0.0",
        "language": "es"
      },
      timestamp: new Date(),
    };

    if (this.validParam(pagination)) {
      response.pagination = pagination;
    }

    if (Array.isArray(data)) {
      response.data = {
        count: data.length,
        rows: data,
      };
    } else if (this.validParam(data)) {
      response.data = data;
    }

    return response;
  },
  validParam(param) {
    return param !== undefined && param !== null;
  }
}

export default RequestUtil;


