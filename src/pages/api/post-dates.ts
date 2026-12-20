import { createGetHandler } from "src/libs/apiHandler";
import { getPostDates } from "src/libs/microcms";

export default createGetHandler(() => {
  return getPostDates();
});
