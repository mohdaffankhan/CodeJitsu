import {
  Book,
  Code,
  LogOut,
  Menu,
  Sunset,
  Trees,
  User,
  Zap,
  Settings,
  ChevronDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuthStore } from "@/store/useAuthStore";
import SignoutButton from "./SignoutButton";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: React.ReactNode;
  items?: MenuItem[];
}

interface NavbarProps {
  logo?: {
    url: string;
    src: string;
    alt: string;
    title: string;
  };
  menu?: MenuItem[];
  userMenu?: {
    signout: {
      title: string;
      url: string;
    };
    signup: {
      title: string;
      url: string;
    };
  };
}

export const Navbar = ({
  logo = {
    url: "/",
    src: "/logo.svg",
    alt: "logo",
    title: "MyApp",
  },
  menu = [
    { title: "Home", url: "/" },
    { title: "Problems", url: "/problems" },
    {
      title: "Resources",
      url: "#",
      items: [
        {
          title: "Help Center",
          description: "Get answers and tips",
          icon: <Zap className="w-4 h-4" />,
          url: "/help",
        },
        {
          title: "Contact Us",
          description: "Reach out for support",
          icon: <Sunset className="w-4 h-4" />,
          url: "/contact",
        },
        {
          title: "Status",
          description: "Service uptime info",
          icon: <Trees className="w-4 h-4" />,
          url: "/status",
        },
        {
          title: "Terms of Service",
          description: "Our policies and rules",
          icon: <Book className="w-4 h-4" />,
          url: "/terms",
        },
      ],
    },
    { title: "Pricing", url: "/pricing" },
  ],
  userMenu = {
    signout: { title: "Sign out", url: "/logout" },
    signup: { title: "Sign up", url: "/signup" },
  },
}: NavbarProps) => {
  const { authUser } = useAuthStore();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (menu: string) => {
    setOpenDropdown(openDropdown === menu ? null : menu);
  };

  const handleHoverOpen = (menu: string) => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
    setOpenDropdown(menu);
  };

  const handleHoverClose = (menu: string) => {
    const timeout = setTimeout(() => {
      if (openDropdown === menu) {
        setOpenDropdown(null);
      }
    }, 200);
    setHoverTimeout(timeout);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 dark:bg-gray-900">
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo + Main Menu */}
        <div className="flex items-center space-x-8">
          <Link to={logo.url} className="flex items-center space-x-2">
            <img src={logo.src} alt={logo.alt} className="h-8 w-auto" />
            <span className="text-xl font-semibold tracking-tight dark:text-white">
              {logo.title}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            {menu.map((item) => (
              <div key={item.title} className="relative">
                {item.items ? (
                  <div
                    ref={dropdownRef}
                    onMouseEnter={() => handleHoverOpen(item.title)}
                    onMouseLeave={() => handleHoverClose(item.title)}
                  >
                    <button
                      onClick={() => toggleDropdown(item.title)}
                      className={`flex items-center px-4 py-2 text-sm font-medium rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 ${
                        openDropdown === item.title
                          ? "text-primary dark:text-primary-400"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {item.title}
                      <ChevronDown
                        className={`ml-1 h-4 w-4 transition-transform ${
                          openDropdown === item.title ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {openDropdown === item.title && (
                      <div className="absolute left-0 mt-1 w-56 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 dark:bg-gray-800 dark:ring-gray-600">
                        <div className="py-1">
                          {item.items.map((subItem) => (
                            <Link
                              key={subItem.title}
                              to={subItem.url}
                              className="flex items-start px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-150"
                              onClick={() => setOpenDropdown(null)}
                            >
                              <span className="mr-3 text-gray-600 dark:text-gray-400">
                                {subItem.icon}
                              </span>
                              <div>
                                <p className="font-medium text-gray-800 dark:text-gray-200">
                                  {subItem.title}
                                </p>
                                {subItem.description && (
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {subItem.description}
                                  </p>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.url}
                    className="px-4 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    {item.title}
                  </Link>
                )}
              </div>
            ))}
          </nav>
        </div>

        {/* User Controls */}
        <div className="flex items-center space-x-4">
          {authUser ? (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => toggleDropdown("profile")}
                className="flex items-center space-x-2 focus:outline-none"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 border border-gray-200 dark:border-gray-700">
                  <img
                    src={
                      authUser.image ||
                      "https://avatar.iran.liara.run/public/boy"
                    }
                    alt="User Avatar"
                    className="object-cover w-full h-full"
                  />
                </div>
              </button>

              {openDropdown === "profile" && (
                <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 dark:bg-gray-800 dark:ring-gray-600">
                  <div className="py-1.5 space-y-1">
                    <div className="px-4 py-3">
                      <p className="text-sm font-semibold text-gray-900 truncate dark:text-white">
                        {authUser.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate dark:text-gray-400">
                        {authUser.email}
                      </p>
                    </div>
                    <div className="border-t border-gray-200 dark:border-gray-700" />

                    <Link
                      to="/profile"
                      className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-150"
                      onClick={() => setOpenDropdown(null)}
                    >
                      <User className="w-4 h-4 mr-3 text-gray-500 dark:text-gray-400" />
                      <span>My Profile</span>
                    </Link>

                    {authUser.role === "ADMIN" && (
                      <Link
                        to="/add-problem"
                        className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-150"
                        onClick={() => setOpenDropdown(null)}
                      >
                        <Code className="w-4 h-4 mr-3 text-gray-500 dark:text-gray-400" />
                        <span>Add Problem</span>
                      </Link>
                    )}

                    <Link
                      to="/settings"
                      className="flex items-center px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors duration-150"
                      onClick={() => setOpenDropdown(null)}
                    >
                      <Settings className="w-4 h-4 mr-3 text-gray-500 dark:text-gray-400" />
                      <span>Settings</span>
                    </Link>

                    <div className="border-t border-gray-200 dark:border-gray-700" />

                    <SignoutButton
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm font-medium text-red-600 bg-white hover:bg-gray-100 dark:text-red-400 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-md transition-colors duration-150 shadow-sm hover:shadow-md"
                      onClick={() => setOpenDropdown(null)}
                    >
                      <span className="flex items-center">
                        <LogOut className="w-4 h-4 mr-2 group-hover:translate-x-0.5 transition-transform duration-150" />
                        {userMenu.signout.title}
                      </span>
                    </SignoutButton>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
            >
              <Link to={userMenu.signup.url}>{userMenu.signup.title}</Link>
            </Button>
          )}

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="h-9 w-9">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[300px] sm:w-[350px] p-0 dark:bg-gray-800"
              >
                <SheetHeader className="p-4 border-b dark:border-gray-700">
                  <SheetTitle>
                    <Link to={logo.url} className="flex items-center space-x-2">
                      <img
                        src={logo.src}
                        alt={logo.alt}
                        className="h-8 w-auto"
                      />
                      <span className="text-xl font-semibold tracking-tight dark:text-white">
                        {logo.title}
                      </span>
                    </Link>
                  </SheetTitle>
                </SheetHeader>
                <div className="p-4 space-y-4">
                  <Accordion type="single" collapsible className="space-y-1">
                    {menu.map((item) => (
                      <AccordionItem
                        key={item.title}
                        value={item.title}
                        className="border-b-0"
                      >
                        {item.items ? (
                          <>
                            <AccordionTrigger className="py-2 hover:no-underline">
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {item.title}
                              </span>
                            </AccordionTrigger>
                            <AccordionContent className="pt-1 pb-2">
                              <div className="space-y-1">
                                {item.items.map((subItem) => (
                                  <Link
                                    key={subItem.title}
                                    to={subItem.url}
                                    className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                                  >
                                    <div className="text-gray-600 dark:text-gray-400">
                                      {subItem.icon}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        {subItem.title}
                                      </p>
                                      <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {subItem.description}
                                      </p>
                                    </div>
                                  </Link>
                                ))}
                              </div>
                            </AccordionContent>
                          </>
                        ) : (
                          <Link
                            to={item.url}
                            className="block py-2 text-sm font-medium text-gray-700 hover:text-primary dark:text-gray-300 dark:hover:text-primary-400"
                          >
                            {item.title}
                          </Link>
                        )}
                      </AccordionItem>
                    ))}
                  </Accordion>

                  <div className="pt-4 border-t dark:border-gray-700">
                    {authUser ? (
                      <div className="space-y-2">
                        <Link
                          to="/profile"
                          className="block py-2 text-sm font-medium text-gray-700 hover:text-primary dark:text-gray-300 dark:hover:text-primary-400"
                        >
                          My Profile
                        </Link>
                        {authUser.role === "ADMIN" && (
                          <Link
                            to="/add-problem"
                            className="block py-2 text-sm font-medium text-gray-700 hover:text-primary dark:text-gray-300 dark:hover:text-primary-400"
                          >
                            Add Problem
                          </Link>
                        )}
                        <SignoutButton className="block w-full py-2 text-left text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-500 dark:hover:text-red-400">
                          {userMenu.signout.title}
                        </SignoutButton>
                      </div>
                    ) : (
                      <Button asChild variant="default" className="w-full">
                        <Link to={userMenu.signup.url}>
                          {userMenu.signup.title}
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};
