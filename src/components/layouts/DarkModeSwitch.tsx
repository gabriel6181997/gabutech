import { useTheme } from "next-themes";
import { useCallback } from "react";
import { MoonSvg } from "src/components/icons/svg/MoonSvg";
import { SunSvg } from "src/components/icons/svg/SunSvg";

export const DarkModeSwitch = () => {
  const { theme, setTheme } = useTheme();

  const handleChangeTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : "light");
  }, [theme, setTheme]);

  return (
    <button onClick={handleChangeTheme}>
      {theme === "light" && <SunSvg className="h-10 w-10" />}
      {theme === "dark" && <MoonSvg className="h-10 w-10" />}
    </button>
  );
};
