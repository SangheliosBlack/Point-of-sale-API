class RouteLinks {

  static userLinks(id) {
    return {
      self: `/api/users/${id}`,
      update: `/api/users/${id}/update`,
      delete: `/api/users/${id}/delete`,
    };
  }

  static productLinks(id) {
    return {
      self: `/api/products/${id}`,
      update: `/api/products/${id}/update`,
      delete: `/api/products/${id}/delete`,
    };
  }

  static orderLinks(id) {
    return {
      self: `/api/orders/${id}`,
      update: `/api/orders/${id}/update`,
      delete: `/api/orders/${id}/delete`,
    };
  }

}

export default RouteLinks;
