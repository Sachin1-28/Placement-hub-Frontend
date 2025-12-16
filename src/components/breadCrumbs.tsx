"use client";

import React, { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

type TBreadCrumbProps = {
  homeElement: ReactNode;
  separator: ReactNode;
  containerClasses?: string;
  listClasses?: string;
  activeClasses?: string;
  nonClickableClasses?: string;
  capitalizeLinks?: boolean;
  clickableSuffixes?: string[];
};

const NextBreadcrumb = ({
  homeElement,
  separator,
  containerClasses,
  listClasses,
  activeClasses,
  nonClickableClasses,
  capitalizeLinks,
  clickableSuffixes = [],
}: TBreadCrumbProps) => {
  const paths = usePathname();
  const pathNames = paths.split("/").filter((path) => path);

  const predefinedClickableRoutes = [
    "employee-report",
    "student-report",
    "access-add",
    "student-control",
    "drive-control",
    "employee-control",
    "degree-control",
    "access-control",
    "institution-control",
    "role-control",
  ];

  const isClickable = (path: string) => {
    return (
      predefinedClickableRoutes.includes(path) ||
      clickableSuffixes.some((suffix) => path.endsWith(suffix))
    );
  };

  const isObjectId = (path: string) => /^[0-9a-fA-F]{24}$/.test(path);

  return (
    <div className="w-full overflow-x-auto">
      <ul className={`flex items-center flex-wrap ${containerClasses}`}>
        <li className={listClasses}>
          <Link href={"/"}>{homeElement}</Link>
        </li>
        {pathNames.length > 0 && separator}
        {pathNames.map((link, index) => {
          let href = `/${pathNames.slice(0, index + 1).join("/")}`;
          let itemClasses =
            paths === href ? `${listClasses} ${activeClasses}` : listClasses;
          let itemLink = capitalizeLinks
            ? link[0].toUpperCase() + link.slice(1, link.length)
            : link;

          itemLink = isObjectId(link) ? "Edit" : itemLink;

          return (
            <React.Fragment key={index}>
              <li
                className={
                  isClickable(link)
                    ? itemClasses
                    : `${itemClasses} ${nonClickableClasses}`
                }
              >
                {isClickable(link) ? (
                  <Link href={href}>{itemLink}</Link>
                ) : (
                  <span className="truncate max-w-[100px] sm:max-w-[150px] md:max-w-[200px]">
                    {itemLink}
                  </span>
                )}
              </li>
              {pathNames.length !== index + 1 && separator}
            </React.Fragment>
          );
        })}
      </ul>
    </div>
  );
};

export default NextBreadcrumb;
