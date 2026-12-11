"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface PublicHeaderProps {
  editionYear: number;
  editionLabel: string;
  isArchived?: boolean;
  basePath?: string;
}

/**
 * Builds a route path prefixed with `basePath` (for archived editions such as `/2026`).
 */
function buildHref(basePath: string | undefined, path: string): string {
  const normalizedBase = basePath ? basePath.replace(/\/+$/, "") : "";
  if (path === "/") {
    return normalizedBase || "/";
  }
  return `${normalizedBase}${path}`;
}

const mobileNavigationLinks = [
  ["Home", "/"],
  ["Call for Papers", "/call-for-papers"],
  ["Keynote Speakers", "/speakers"],
  ["Gallery", "/gallery"],
  ["Paper Submission", "/paper-submission"],
  ["Technical Programs", "/technical-programs"],
  ["Registration", "/registration"],
  ["Scientific Committee", "/committees/scientific"],
  ["Advisory Committee", "/committees/advisory"],
  ["Technical Program Committee", "/committees/technical"],
  ["AAIA Committee", "/committees/aaia"],
  ["Technical Sponsors", "/sponsors"],
  ["Contact", "/contact"],
] as const;

export function PublicHeader({
  editionYear,
  editionLabel,
  isArchived = false,
  basePath,
}: PublicHeaderProps) {
  const [openDropdown, setOpenDropdown] = useState<
    "authors" | "committee" | null
  >(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleDropdown = (menu: "authors" | "committee") => {
    setOpenDropdown((prev) => (prev === menu ? null : menu));
  };

  const closeAllMenus = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const href = (path: string) => buildHref(basePath, path);

  return (
    <header
      ref={headerRef}
      className="relative z-50 bg-black/20  backdrop-blur-lg"
    >
      {isArchived && (
        <div className="bg-amber-900/95 text-amber-100 text-xs sm:text-sm py-1.5 px-4 text-center border-b border-amber-700/60">
          Viewing archived {editionLabel || `MetaSphere ${editionYear}`} edition.{" "}
          <Link
            href="/"
            onClick={closeAllMenus}
            className="underline font-semibold text-orange-300 hover:text-orange-200 ml-1"
          >
            Go to current edition
          </Link>
        </div>
      )}

      {/* Banner Section */}
      <div className="relative">
        <img
          src="/Assets/METASPHERE WEBSITE BANNER .svg"
          alt="Conference Banner"
          className="w-full h-auto object-cover"
          fetchPriority="high"
        />
        <div className="absolute inset-0 pointer-events-none" />
      </div>

      {/* Navigation Bar */}
      <div className="border-y border-white/10 bg-slate-950/95 shadow-lg backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          {/* Logo */}
          <Link
            href={href("/")}
            onClick={closeAllMenus}
            className="flex shrink-0 items-center"
          >
            <span className="whitespace-nowrap text-base font-bold tracking-tight text-white sm:text-lg">
              {editionLabel || `MetaSphere ${editionYear}`}
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden min-w-0 flex-1 items-center justify-end gap-3 xl:flex">
            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-3 text-xs font-semibold 2xl:gap-4 2xl:text-sm"
            >
              <Link
                href={href("/")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Home
              </Link>

              {/* Authors Dropdown */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => toggleDropdown("authors")}
                  aria-expanded={openDropdown === "authors"}
                  className="flex cursor-pointer items-center whitespace-nowrap text-white transition-colors hover:text-orange-300"
                >
                  Authors
                  <ChevronDown className="w-3.5 h-3.5 ml-1" />
                </button>
                {openDropdown === "authors" && (
                  <div className="absolute left-0 top-full z-50 mt-2 w-48 rounded-md border border-slate-200 bg-white py-1 shadow-xl">
                    <Link
                      href={href("/call-for-papers")}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-gray-700 hover:bg-orange-100"
                    >
                      Call For Papers
                    </Link>
                    <Link
                      href={href("/paper-submission")}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-gray-700 hover:bg-orange-100"
                    >
                      Paper Submission
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href={href("/technical-programs")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Technical Programs
              </Link>
              <Link
                href={href("/registration")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Registration
              </Link>
              <Link
                href={href("/speakers")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Keynote Speakers
              </Link>
              <Link
                href={href("/gallery")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Gallery
              </Link>

              {/* Committee Dropdown */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => toggleDropdown("committee")}
                  aria-expanded={openDropdown === "committee"}
                  className="flex cursor-pointer items-center whitespace-nowrap text-white transition-colors hover:text-orange-300"
                >
                  Committee
                  <ChevronDown className="w-3.5 h-3.5 ml-1" />
                </button>
                {openDropdown === "committee" && (
                  <div className="absolute left-0 top-full z-50 mt-2 w-56 rounded-md border border-slate-200 bg-white py-1 shadow-xl">
                    <Link
                      href={href("/committees/scientific")}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-gray-700 hover:bg-orange-100"
                    >
                      Scientific Committee
                    </Link>
                    <Link
                      href={href("/committees/advisory")}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-gray-700 hover:bg-orange-100"
                    >
                      Advisory Committee
                    </Link>
                    <Link
                      href={href("/committees/technical")}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-gray-700 hover:bg-orange-100"
                    >
                      Technical Programs Committee
                    </Link>
                    <Link
                      href={href("/committees/aaia")}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-gray-700 hover:bg-orange-100"
                    >
                      AAIA Committee
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href={href("/sponsors")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Technical Sponsors
              </Link>
              <Link
                href={href("/contact")}
                onClick={closeAllMenus}
                className="whitespace-nowrap text-white transition-colors hover:text-orange-300"
              >
                Contact
              </Link>
            </nav>

            {/* Register Button */}
            <Link
              href={href("/registration")}
              onClick={closeAllMenus}
              className="shrink-0 whitespace-nowrap rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-600 2xl:px-4 2xl:text-sm"
            >
              Register Now
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-controls="public-mobile-menu"
            aria-expanded={mobileMenuOpen}
            className="cursor-pointer rounded-lg p-2 text-white transition-colors hover:bg-white/10 xl:hidden"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav
          id="public-mobile-menu"
          aria-label="Mobile navigation"
          className="max-h-[70dvh] overflow-y-auto border-t border-white/10 bg-slate-950/95 px-4 py-3 text-white shadow-xl backdrop-blur-lg xl:hidden"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-1 sm:grid-cols-2">
            {mobileNavigationLinks.map(([label, path]) => (
              <Link
                key={path}
                href={href(path)}
                onClick={closeAllMenus}
                className="block rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 hover:text-orange-300"
              >
                {label}
              </Link>
            ))}
            <Link
              href={href("/registration")}
              onClick={closeAllMenus}
              className="block rounded-lg bg-orange-500 px-3 py-2.5 text-center text-sm font-bold transition-colors hover:bg-orange-600 sm:col-span-2"
            >
              Register Now
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
