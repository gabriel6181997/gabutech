import { ArchiveCard } from "src/components/layouts/sidebar/ArchiveCard";
import { ProfileCard } from "src/components/layouts/sidebar/ProfileCard";
import { SearchBox } from "src/components/layouts/sidebar/SearchBox";
import { TagCard } from "src/components/layouts/sidebar/TagCard";

export const Sidebar = () => {
  return (
    <aside className="block">
      <div className="flex flex-col-reverse md:flex-col">
        <div className="mt-10 md:mt-0">
          <SearchBox />
        </div>

        <div className="mt-10">
          <ProfileCard />
        </div>
      </div>

      <div className="mt-10">
        <TagCard />
      </div>

      <div className="mt-10">
        <ArchiveCard />
      </div>
    </aside>
  );
};
