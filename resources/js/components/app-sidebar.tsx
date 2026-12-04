import { Link } from '@inertiajs/react';
import { BookOpen, FolderGit2, LayoutGrid, UserCog2, Shapes, Coffee, TrendingUp, CircleDollarSign } from 'lucide-react';
// import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { usePage } from '@inertiajs/react';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: TrendingUp,
    },

    {
        title: 'Menu',
        href: '/menu-items',
        icon: Coffee,
    },

    {
        title: 'Kategori',
        href: '/categories',
        icon: Shapes,
    },

    {
        title: 'Kasir',
        href: '/kasir',
        icon: CircleDollarSign,
    },

    {
        title: 'Pengaturan',
        href: '/pengaturan',
        icon: UserCog2,
    }
];

// const footerNavItems: NavItem[] = [
//     {
//         title: 'Repository',
//         href: 'https://github.com/laravel/react-starter-kit',
//         icon: FolderGit2,
//     },
//     {
//         title: 'Documentation',
//         href: 'https://laravel.com/docs/starter-kits#react',
//         icon: BookOpen,
//     },
// ];

export function AppSidebar() {

    const { auth } = usePage().props as any;
    const isAdmin = auth?.user?.role === 'admin';

    const filteredMainNavItems = mainNavItems.filter(item => {
        const adminOnlyMenus = ['Menu', 'Kategori', 'Pengaturan'];

        if (adminOnlyMenus.includes(item.title)) {
            return isAdmin; 
            
        }
        return true;
    });

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            {/* <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link> */}
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredMainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                {/* <NavFooter items={footerNavItems} className="mt-auto" /> */}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
