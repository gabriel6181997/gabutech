import Link from "next/link";
import { NAVITEMS } from "src/utils/navitemutil";

export const ButtonNavigation = () => {
  return (
    <nav className="fixed bottom-0 w-full">
      <ul className="flex">
        {NAVITEMS.map((navitem) => {
          return (
            <li className="flex-1 bg-blue-300 p-[6px] text-center font-bold" key={navitem.title}>
              <Link href={navitem.link}>{navitem.title}</Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
