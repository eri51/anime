"use client";

import type { FormEvent, ReactNode } from "react";

type CatalogFilterFormProps = {
  className?: string;
  children: ReactNode;
};

/** GET-форма фильтров без пустых параметров в адресной строке. */
export function CatalogFilterForm({
  className,
  children,
}: CatalogFilterFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    const data = new FormData(event.currentTarget);

    for (const [name, value] of data.entries()) {
      if (typeof value !== "string") continue;

      const trimmed = value.trim();
      if (!trimmed) continue;
      if (name === "sort" && trimmed === "popularity") continue;

      params.append(name, trimmed);
    }

    const query = params.toString();
    window.location.assign(query ? `/catalog?${query}` : "/catalog");
  }

  return (
    <form
      action="/catalog"
      method="get"
      className={className}
      autoComplete="off"
      onSubmit={handleSubmit}
    >
      {children}
    </form>
  );
}
