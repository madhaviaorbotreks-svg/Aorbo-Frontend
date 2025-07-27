import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const ToggleGroupContext = React.createContext({
    size: "default",
    disabled: false,
});

const ToggleGroup = React.forwardRef(({ className, ...props }, ref) => (
    <ToggleGroupPrimitive.Root
        ref={ref}
        className={cn(
            "inline-flex items-center justify-center rounded-md bg-muted p-1 text-muted-foreground",
            className
        )}
        {...props}
    />
));

ToggleGroup.displayName = ToggleGroupPrimitive.Root.displayName;

const ToggleGroupItem = React.forwardRef(
    ({ className, children, size, disabled, ...props }, ref) => {
        const context = React.useContext(ToggleGroupContext);

        return (
            <ToggleGroupPrimitive.Item
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm",
                    context.disabled || disabled
                        ? "disabled:pointer-events-none disabled:opacity-50"
                        : "hover:bg-muted-foreground/10",
                    className
                )}
                disabled={context.disabled || disabled}
                data-size={size || context.size}
                {...props}
            >
                {children}
            </ToggleGroupPrimitive.Item>
        );
    }
);

ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;

export { ToggleGroup, ToggleGroupItem };
