"use client";

import { memo } from "react";
import { SearchSvg } from "src/components/icons/svg/SearchSvg";
import { useSearch } from "src/libs/hooks/useSearch";

export const SearchBox = memo(() => {
  const { searchKeyword, handleSearchKeyword, handleSearch } = useSearch();

  return (
    <form onSubmit={handleSearch} className="relative">
      <input
        className="mx-auto block w-full rounded-md border-2 border-blue-200 px-2 py-3"
        type="text"
        placeholder="検索"
        value={searchKeyword}
        onChange={handleSearchKeyword}
      />
      <button className="absolute top-[14px] right-2">
        <SearchSvg className="h-6 w-6 text-blue-300" />
      </button>
    </form>
  );
});

SearchBox.displayName = "SearchBox";
