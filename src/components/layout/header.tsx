'use client';

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Menu,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import type { Page } from '@/firebase/services/pages';

interface HeaderProps {
  pages: Page[];
  theme?: string;
}

export function Header({ pages, theme }: HeaderProps) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const pathname = usePathname();
  const isTheme2 = theme === 'theme2';
  const isTheme3 = theme === 'theme3';
  const isTheme4 = theme === 'theme4';

  const [scrolled, setScrolled] = useState(false);
  const [hasHero, setHasHero] = useState(false);

  useEffect(() => {
    if (!isTheme4) return;

    const checkHero = () => {
      // Find the first block element on the page
      const firstSection = document.querySelector('main > *:first-child, main section:first-of-type');
      const isHero = firstSection?.classList.contains('min-h-[75vh]') || 
                     firstSection?.classList.contains('min-h-[100vh]') || 
                     firstSection?.classList.contains('min-h-[50vh]') ||
                     firstSection?.querySelector('[class*="hero"]') || 
                     firstSection?.classList.contains('hero') ||
                     document.querySelector('.hero') !== null;
      setHasHero(!!isHero);
    };

    checkHero();
    // Also re-check on pathname change (in case of client-side navigation)
    const observer = new MutationObserver(checkHero);
    observer.observe(document.body, { childList: true, subtree: true });

    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, [isTheme4, pathname]);

  const navLinks = pages.map(p => ({
    href: p.slug === 'home' ? '/' : `/${p.slug}`,
    label: p.title,
  }));

  if (!mounted) {
    return <header className="h-20 bg-background border-b w-full" />;
  }

  return (
    <header className={cn(
      "w-full transition-all duration-300",
      isTheme4 
        ? hasHero
          ? scrolled
            ? "fixed top-0 left-0 z-50 bg-[#1B2B4B]/95 text-white border-b border-white/10 py-2 h-20 flex items-center shadow-lg backdrop-blur-md"
            : "fixed top-0 left-0 z-50 bg-transparent text-white border-b border-transparent py-4 h-24 flex items-center"
          : "sticky top-0 z-50 bg-[#1B2B4B] text-white border-b border-white/10 py-2 h-20 flex items-center shadow-md"
        : "sticky top-0 z-50 w-full",
      !isTheme4 && (
        isTheme2 
          ? "bg-white/5 backdrop-blur-md border-b border-[var(--border)] h-20 flex items-center" 
          : isTheme3
            ? "bg-white border-b border-gray-200 h-20 flex items-center"
            : "border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      )
    )}>
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex items-center justify-between w-full">
          <div className="flex items-center gap-12">
            <Link href="/" className="mr-6 flex items-center space-x-2">
               <div className={cn(
                  "flex items-center justify-center rounded-full transition-all",
                  isTheme3 ? "h-10 w-10 bg-[#0d1b3e] text-white" : "",
                  isTheme4 ? "h-10 w-10 bg-[#D4A853] text-[#1B2B4B]" : ""
               )}>
                  <GraduationCap className={cn("h-6 w-6 text-primary", (isTheme2 || isTheme3) && "text-white", isTheme4 && "text-[#1B2B4B]")} />
               </div>
                <span className={cn(
                  "hidden font-bold sm:inline-block font-headline",
                  isTheme2 ? "text-2xl text-white tracking-tight" : 
                  isTheme3 ? "text-2xl text-[#0d1b3e] tracking-tight uppercase" : 
                  isTheme4 ? "text-2xl text-white tracking-wide uppercase font-headline" : "text-2xl text-foreground tracking-tight"
                )}>
                Modern School
              </span>
            </Link>
            <nav className="flex items-center space-x-8 text-sm font-medium">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'transition-all duration-200 relative group',
                    isTheme2 ? 'text-[var(--text-secondary)] hover:text-[var(--accent)] font-body' : 
                    isTheme3 ? 'text-[#0d1b3e] hover:text-[#cc2936] font-body uppercase tracking-wider text-xs font-bold' :
                    isTheme4 ? 'text-white/80 hover:text-[#D4A853] font-body uppercase tracking-widest text-xs font-bold' :
                    'hover:text-primary',
                    pathname === link.href 
                      ? isTheme4 ? 'text-[#D4A853]' : 'text-primary' 
                      : (isTheme2 ? 'text-[var(--text-secondary)]' : (isTheme3 ? 'text-[#0d1b3e]' : (isTheme4 ? 'text-white/80' : 'text-foreground/60')))
                  )}
                >
                  {link.label}
                  {(isTheme2 || isTheme3 || isTheme4) && (
                    <span className={cn(
                      "absolute -bottom-1 left-0 h-0.5 transition-all duration-300",
                      isTheme2 ? "bg-[var(--accent)]" : (isTheme3 ? "bg-[#cc2936]" : "bg-[#D4A853]"),
                      pathname === link.href ? "w-full" : "w-0 group-hover:w-full"
                    )} />
                  )}
                </Link>
              ))}
            </nav>
          </div>
          
          {(isTheme2 || isTheme3 || isTheme4) && (
            <div className="flex items-center gap-4">
              <Button variant="outline" className={cn(
                "rounded-full px-6",
                isTheme2 ? "border-white text-white hover:bg-white hover:text-[#0a0f1e]" :
                isTheme3 ? "border-[#0d1b3e] text-[#0d1b3e] hover:bg-[#0d1b3e] hover:text-white uppercase text-xs font-bold" :
                isTheme4 ? "border-[#D4A853] text-[#D4A853] hover:bg-[#D4A853] hover:text-[#1B2B4B] uppercase text-xs font-bold" : ""
              )}>
                {isTheme3 ? "Join" : "Login"}
              </Button>
              <Button className={cn(
                "rounded-full px-8 border-none",
                isTheme2 ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:scale-105 shadow-[0_0_15px_rgba(99,102,241,0.4)]" :
                isTheme3 ? "bg-[#0d1b3e] text-white hover:bg-[#162347] uppercase text-xs font-bold" :
                isTheme4 ? "bg-[#C0272D] text-white hover:bg-[#e63946] hover:scale-105 uppercase text-xs font-bold shadow-[0_4px_12px_rgba(192,39,45,0.3)]" : ""
              )}>
                 {isTheme3 ? (
                   <span className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Portal
                   </span>
                 ) : isTheme4 ? (
                   <span className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Portal
                   </span>
                 ) : "Apply Now"}
              </Button>
            </div>
          )}
        </div>
 
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" className="px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden">
                <Menu className={cn("h-6 w-6", (isTheme2 || isTheme4) && "text-white", isTheme3 && "text-[#0d1b3e]")} />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className={cn("pr-0", isTheme2 && "bg-[#0a0f1e] text-white border-white/10", isTheme4 && "bg-[#1B2B4B] text-white border-white/10")}>
              <Link
                href="/"
                className="mb-6 flex items-center"
              >
                <GraduationCap className={cn("mr-2 h-6 w-6 text-primary", (isTheme2 || isTheme3) && "text-white", isTheme4 && "text-[#D4A853]")} />
                <span className={cn(
                  "font-bold text-lg font-headline",
                  isTheme2 ? "text-white" :
                  isTheme3 ? "text-[#0d1b3e]" :
                  isTheme4 ? "text-white" :
                  "text-foreground"
                )}>
                  Modern School
                </span>
              </Link>
              <div className="flex flex-col space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'transition-all duration-200 relative group',
                      isTheme2 ? 'text-white/80 hover:text-[var(--accent)] font-body' : 
                      isTheme3 ? 'text-[#0d1b3e] hover:text-[#cc2936] font-body uppercase tracking-wider text-xs font-bold' :
                      isTheme4 ? 'text-white/80 hover:text-[#D4A853] font-body uppercase tracking-widest text-xs font-bold' :
                      'hover:text-primary',
                      pathname === link.href ? 'text-primary font-semibold' : 'text-foreground/80'
                    )}
                  >
                    {link.label}
                    {(isTheme2 || isTheme3 || isTheme4) && (
                      <span className={cn(
                        "absolute -bottom-1 left-0 h-0.5 transition-all duration-300",
                        isTheme2 ? "bg-[var(--accent)]" : (isTheme3 ? "bg-[#cc2936]" : "bg-[#D4A853]"),
                        pathname === link.href ? "w-full" : "w-0 group-hover:w-full"
                      )} />
                    )}
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
           <div className="md:hidden flex items-center">
             <Link href="/" className="flex items-center space-x-2">
                <GraduationCap className={cn("h-6 w-6 text-primary", (isTheme2 || isTheme3) && "text-white", isTheme4 && "text-[#D4A853]")} />
                <span className={cn(
                  "font-bold sm:inline-block font-headline",
                  isTheme2 ? "text-white" :
                  isTheme3 ? "text-[#0d1b3e]" :
                  isTheme4 ? "text-white" :
                  "text-foreground"
                )}>
                  Modern School
                </span>
              </Link>
           </div>
        </div>
      </div>
    </header>
  );
}

