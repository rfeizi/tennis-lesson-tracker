// Helper to add user_id filter for non-admin users
const addUserFilter = (baseQuery, userRole, paramIndex = 1) => {
  if (userRole === 'admin') {
    return { query: baseQuery, params: [] };
  }
  
  // Add WHERE or AND clause depending on whether WHERE already exists
  const hasWhere = baseQuery.toUpperCase().includes('WHERE');
  const filter = hasWhere ? ' AND c.user_id = $' : ' WHERE c.user_id = $';
  
  return {
    query: baseQuery + filter + paramIndex,
    userIdParam: true
  };
};

// Helper to build conditional queries for admin vs coach
const buildQuery = (adminQuery, coachQuery, userRole) => {
  return userRole === 'admin' ? adminQuery : coachQuery;
};

module.exports = {
  addUserFilter,
  buildQuery
};
