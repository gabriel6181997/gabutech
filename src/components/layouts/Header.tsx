import Image from "next/image";
import Link from "next/link";
import { NAVITEMS } from "src/utils/navitemutil";

export const Header = () => {
  return (
    <header className="fixed top-0 right-0 left-0 z-50 h-10 bg-white md:h-[60px]">
      <div className="container mx-auto flex items-center">
        {/* ページの見出し（h1）は各ページに1つだけ置くので、ロゴは h1 にしない */}
        <div className="md:py-2">
          <Link href="/">
            <Image src="/img/logo.png" alt="Gabutech" width={120} height={30} />
          </Link>
        </div>
        <div className="ml-auto flex items-center pr-9">
          <nav>
            <ul className="flex gap-10">
              {NAVITEMS.map((navitem) => {
                return (
                  <li key={navitem.title} className="hidden md:block">
                    <Link
                      href={navitem.link}
                      className="transition-all duration-300 hover:border-b-2 hover:border-blue-300 hover:text-blue-300"
                    >
                      {navitem.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};
