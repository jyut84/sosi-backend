
function buildFilters(qs){
  const filters = { sql: [], params: [] };
  if (qs.q){ filters.sql.push('(p.title LIKE ? OR p.description LIKE ?)'); filters.params.push('%'+qs.q+'%','%'+qs.q+'%'); }
  if (qs.category){ filters.sql.push('c.slug = ?'); filters.params.push(qs.category); }
  if (qs.type){ filters.sql.push('p.type = ?'); filters.params.push(qs.type); }
  if (qs.minPrice){ filters.sql.push('p.base_price >= ?'); filters.params.push(Number(qs.minPrice)); }
  if (qs.maxPrice){ filters.sql.push('p.base_price <= ?'); filters.params.push(Number(qs.maxPrice)); }
  return filters;
}
module.exports = { buildFilters };
