import Link from "next/link";
import { ScrollToTopButton } from "src/components/layouts/ScrollToTopButton";
import { NAVITEMS } from "src/utils/navitemutil";

export const ButtonNavigation = () => {
  // 先頭へ戻るボタンはこのバーの上に重ねて置くので、表示の条件（スマホだけ）もこのバーにそろえる。
  // トップページは Layout を使っていないため、Layout ではなくここに置く
  return (
    <>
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
      <ScrollToTopButton />
    </>
  );
};
