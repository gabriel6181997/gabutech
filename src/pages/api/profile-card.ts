import { createGetHandler } from "src/libs/apiHandler";
import { getProfileCard } from "src/libs/microcms";

export default createGetHandler(() => {
  return getProfileCard();
});
