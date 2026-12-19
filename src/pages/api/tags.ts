import { createGetHandler } from "src/libs/apiHandler";
import { getTags } from "src/libs/microcms";

export default createGetHandler(() => {
  return getTags();
});
