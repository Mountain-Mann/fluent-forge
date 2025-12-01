import { Link, useLocation } from "wouter";
import { Home, BookOpen, MessageCircle, Layers, GraduationCap, BarChart3, Flame } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { useLanguage } from "@/contexts/LanguageContext";

const navItems = [
  { key: "nav.home", icon: Home, href: "/" },
  { key: "nav.reading", icon: BookOpen, href: "/reading" },
  { key: "nav.dialogues", icon: MessageCircle, href: "/dialogues" },
  { key: "nav.vocabulary", icon: Layers, href: "/vocabulary" },
  { key: "nav.grammar", icon: GraduationCap, href: "/grammar" },
  { key: "nav.progress", icon: BarChart3, href: "/progress" },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { t } = useLanguage();
  const { setOpenMobile } = useSidebar();

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  const handleLinkClick = () => {
    setOpenMobile(false);
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" onClick={handleLinkClick}>
          <div className="flex items-center gap-3 cursor-pointer" data-testid="link-logo">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Flame className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-lg leading-tight">Fluent Forge</span>
              <span className="text-xs text-muted-foreground">Learn English Easily</span>
            </div>
          </div>
        </Link>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton 
                      asChild
                      isActive={active}
                      data-testid={`nav-${item.key.split('.')[1]}`}
                    >
                      <Link href={item.href} onClick={handleLinkClick}>
                        <Icon className="h-5 w-5" />
                        <span>{t(item.key)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="text-xs text-muted-foreground text-center">
          <p>Learn at your own pace</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
