import { BadRequestError, createGetHandler, getQueryString } from "src/libs/apiHandler";
import { isValidMonth } from "src/libs/jstMonth";
import { getPostsByMonth } from "src/libs/microcms";

/** GET /api/posts-by-month?month=2026-12 */
export default createGetHandler((query) => {
  const month = getQueryString(query.month);
  if (!isValidMonth(month)) {
    throw new BadRequestError("month must be in YYYY-MM format");
  }
  return getPostsByMonth(month);
});
