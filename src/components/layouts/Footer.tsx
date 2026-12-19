import Link from "next/link";

const NAVITEMS = [
  {
    href: "/",
    title: "HOME",
  },
  {
    href: "/privacy",
    title: "プライバシーポリシー",
  },
  {
    href: "/disclaimer",
    title: "免責事項",
  },
];

export const Footer = () => {
  return (
    <footer className="bg-blue-200 pt-6 pb-12 md:pb-8">
      <ul className="flex justify-center gap-6 xl:container">
        {NAVITEMS.map((navitem) => {
          return (
            <li key={navitem.title}>
              <Link
                href={navitem.href}
                className="transition-all duration-300 hover:border-b-2 hover:border-blue-900 hover:font-bold hover:text-blue-900"
              >
                {navitem.title}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="pt-2 text-center">
        <small lang="en">© 2021 Gabutech</small>
      </p>
    </footer>
  );
};
