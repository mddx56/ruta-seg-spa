import { useEffect, useMemo, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'

import { SideLink, sectionOrder } from '@/data/sidelinks'
import useCheckActiveNav from '@/hooks/use-check-active-nav'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/stores/preferences-store'
import { Button, buttonVariants } from './custom/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'

interface NavProps extends React.HTMLAttributes<HTMLDivElement> {
    isCollapsed: boolean
    links: SideLink[]
    closeNav: () => void
}

interface NavSection {
    name: string
    links: SideLink[]
}

const NO_SECTION = 'Otros'

function groupBySection(links: SideLink[]): NavSection[] {
    const byName = new Map<string, SideLink[]>()
    for (const link of links) {
        const name = link.section ?? NO_SECTION
        byName.set(name, [...(byName.get(name) ?? []), link])
    }
    const rank = (name: string) => {
        const index = sectionOrder.indexOf(name)
        return index === -1 ? sectionOrder.length : index
    }
    return [...byName.entries()]
        .sort(([a], [b]) => rank(a) - rank(b))
        .map(([name, sectionLinks]) => ({ name, links: sectionLinks }))
}

export default function Nav({ links, isCollapsed, className, closeNav }: NavProps) {
    const sections = useMemo(() => groupBySection(links), [links])

    const renderLink = ({ sub, ...rest }: SideLink) => {
        const key = `${rest.title}-${rest.href}`
        if (isCollapsed && sub) return <NavLinkIconDropdown {...rest} sub={sub} key={key} closeNav={closeNav} />
        if (isCollapsed) return <NavLinkIcon {...rest} key={key} closeNav={closeNav} />
        if (sub) return <NavLinkDropdown {...rest} sub={sub} key={key} closeNav={closeNav} />
        return <NavLink {...rest} key={key} closeNav={closeNav} />
    }

    return (
        <div data-collapsed={isCollapsed} className={cn('group bg-background py-2', className)}>
            <TooltipProvider delayDuration={0}>
                <nav className='grid gap-0.5 px-2 group-[[data-collapsed=true]]:justify-center'>
                    {sections.map((section, index) => (
                        <div key={section.name} className='grid gap-0.5'>
                            {isCollapsed ? (
                                index > 0 && <div className='mx-auto my-2 h-px w-6 bg-border' />
                            ) : (
                                <p className='px-3 pb-1 pt-3 text-xs font-medium uppercase tracking-wider text-muted-foreground'>
                                    {section.name}
                                </p>
                            )}
                            {section.links.map(renderLink)}
                        </div>
                    ))}
                </nav>
            </TooltipProvider>
        </div>
    )
}

interface NavLinkProps extends SideLink {
    subLink?: boolean
    closeNav: () => void
}

function LinkLabel({ label }: { label?: string }) {
    if (!label) return null
    return <div className='ml-2 rounded-lg bg-primary px-1 text-[0.625rem] text-primary-foreground'>{label}</div>
}

function NavLink({ title, icon, label, href, closeNav, subLink = false }: NavLinkProps) {
    const { checkActiveNav } = useCheckActiveNav()
    const active = checkActiveNav(href)
    const ref = useRef<HTMLAnchorElement>(null)

    useEffect(() => {
        if (active) ref.current?.scrollIntoView({ block: 'nearest' })
    }, [active])

    return (
        <Link
            ref={ref}
            to={href}
            onClick={closeNav}
            className={cn(
                buttonVariants({ variant: active ? 'secondary' : 'ghost', size: 'sm' }),
                'h-9 justify-start text-wrap rounded-md px-3',
                subLink && 'h-8 w-full px-2',
            )}
            aria-current={active ? 'page' : undefined}
        >
            <div className='mr-2 [&_svg]:size-4'>{icon}</div>
            {title}
            <LinkLabel label={label} />
        </Link>
    )
}

function NavLinkDropdown({ title, icon, label, sub, closeNav }: NavLinkProps) {
    const { checkActiveNav } = useCheckActiveNav()
    const openGroup = usePreferences((state) => state.sidebarOpenGroup)
    const setOpenGroup = usePreferences((state) => state.setSidebarOpenGroup)
    const isChildActive = !!sub?.some((item) => checkActiveNav(item.href))

    useEffect(() => {
        if (isChildActive) setOpenGroup(title)
    }, [isChildActive, title, setOpenGroup])

    return (
        <Collapsible open={openGroup === title} onOpenChange={(open) => setOpenGroup(open ? title : null)}>
            <CollapsibleTrigger
                className={cn(
                    buttonVariants({ variant: 'ghost', size: 'sm' }),
                    'group h-9 w-full justify-start rounded-md px-3',
                    isChildActive && 'font-semibold',
                )}
            >
                <div className='mr-2 [&_svg]:size-4'>{icon}</div>
                {title}
                <LinkLabel label={label} />
                <span className='ml-auto transition-all group-data-[state="open"]:-rotate-180'>
                    <ChevronDown className='size-4' />
                </span>
            </CollapsibleTrigger>
            <CollapsibleContent className='collapsibleDropdown' asChild>
                <ul className='ml-5 space-y-0.5 border-l pl-2'>
                    {sub!.map((sublink) => (
                        <li key={`${sublink.title}-${sublink.href}`} className='mt-0.5'>
                            <NavLink {...sublink} subLink closeNav={closeNav} />
                        </li>
                    ))}
                </ul>
            </CollapsibleContent>
        </Collapsible>
    )
}

function NavLinkIcon({ title, icon, label, href, closeNav }: NavLinkProps) {
    const { checkActiveNav } = useCheckActiveNav()
    return (
        <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
                <Link
                    to={href}
                    onClick={closeNav}
                    className={cn(
                        buttonVariants({ variant: checkActiveNav(href) ? 'secondary' : 'ghost', size: 'icon' }),
                        'h-10 w-10 [&_svg]:size-4',
                    )}
                >
                    {icon}
                    <span className='sr-only'>{title}</span>
                </Link>
            </TooltipTrigger>
            <TooltipContent side='right' className='flex items-center gap-4'>
                {title}
                {label && <span className='ml-auto text-muted-foreground'>{label}</span>}
            </TooltipContent>
        </Tooltip>
    )
}

function NavLinkIconDropdown({ title, icon, label, sub }: NavLinkProps) {
    const { checkActiveNav } = useCheckActiveNav()
    const isChildActive = !!sub?.some((item) => checkActiveNav(item.href))

    return (
        <DropdownMenu>
            <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                        <Button variant={isChildActive ? 'secondary' : 'ghost'} size='icon' className='h-10 w-10 [&_svg]:size-4'>
                            {icon}
                        </Button>
                    </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent side='right' className='flex items-center gap-4'>
                    {title}
                    {label && <span className='ml-auto text-muted-foreground'>{label}</span>}
                    <ChevronDown className='-rotate-90 text-muted-foreground' />
                </TooltipContent>
            </Tooltip>
            <DropdownMenuContent side='right' align='start' sideOffset={4}>
                <DropdownMenuLabel>
                    {title} {label ? `(${label})` : ''}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {sub!.map((item) => (
                    <DropdownMenuItem key={`${item.title}-${item.href}`} asChild>
                        <Link to={item.href} className={cn(checkActiveNav(item.href) && 'bg-secondary')}>
                            {item.icon} <span className='ml-2 max-w-52 text-wrap'>{item.title}</span>
                            {item.label && <span className='ml-auto text-xs'>{item.label}</span>}
                        </Link>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
