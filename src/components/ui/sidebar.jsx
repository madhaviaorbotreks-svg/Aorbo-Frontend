import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const sidebarVariants = cva(
    "group relative flex h-full w-full flex-col gap-4 border-r bg-background p-4 transition-all duration-300 ease-in-out",
    {
        variants: {
            variant: {
                default: "border-border",
                secondary: "border-secondary bg-secondary/10",
            },
            size: {
                default: "w-64",
                sm: "w-16",
                lg: "w-80",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
);

const Sidebar = React.forwardRef(
    ({ className, variant, size, ...props }, ref) => (
        <aside
            ref={ref}
            className={cn(sidebarVariants({ variant, size }), className)}
            {...props}
        />
    )
);

Sidebar.displayName = "Sidebar";

function useSidebar() {
    const [isOpen, setIsOpen] = React.useState(true);

    const toggle = React.useCallback(() => {
        setIsOpen((prev) => !prev);
    }, []);

    const close = React.useCallback(() => {
        setIsOpen(false);
    }, []);

    const open = React.useCallback(() => {
        setIsOpen(true);
    }, []);

    return {
        isOpen,
        toggle,
        close,
        open,
    };
}

export { Sidebar, sidebarVariants, useSidebar };
