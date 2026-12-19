import { BadRequestError, createGetHandler, getQueryString } from "src/libs/apiHandler";
import { searchPosts } from "src/libs/microcms";

const MAX_KEYWORD_LENGTH = 100;

/** GET /api/search?q=キーワード */
export default createGetHandler((query) => {
  const keyword = getQueryString(query.q).trim();
  if (!keyword || keyword.length > MAX_KEYWORD_LENGTH) {
    throw new BadRequestError(`q must be 1-${MAX_KEYWORD_LENGTH} characters`);
  }
  return searchPosts(keyword);
});
