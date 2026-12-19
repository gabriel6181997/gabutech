import type { FC, ReactNode } from "react";
import { ButtonNavigation } from "src/components/layouts/ButtonNavigation";
import { Footer } from "src/components/layouts/Footer";
import { Header } from "src/components/layouts/Header";
import { Sidebar } from "src/components/layouts/sidebar/Sidebar";

type Props = {
  children: ReactNode;
};

export const Layout: FC<Props> = (props) => {
  return (
    <>
      <Header />
      <div className="mt-10 mb-20 md:mt-[60px]">
        <div className="container block md:flex">
          <main className="md:w-2/3">{props.children}</main>

          <div className="mt-7 md:mt-0 md:w-1/3 md:px-9">
            <Sidebar />
          </div>
        </div>
      </div>
      <Footer />
      <div className="block md:hidden">
        <ButtonNavigation />
      </div>
    </>
  );
};
