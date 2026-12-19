import { BadRequestError, createGetHandler, getQueryString } from "src/libs/apiHandler";
import { getPostsByMonth } from "src/libs/microcms";

/** GET /api/posts-by-month?month=2026-12 */
export default createGetHandler((query) => {
  const month = getQueryString(query.month);
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new BadRequestError("month must be in YYYY-MM format");
  }
  return getPostsByMonth(month);
});
