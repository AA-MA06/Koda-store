import * as react from 'react';
import {
    useState,
    useEffect,
    useCallback,
    useRef,
    useContext,
    createContext,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '../utils/helpers';

const DropdownMenuContext = createContext(null);
const DropdownMenuSubContext = createContext(null);
const DropdownMenuRadioContext = createContext(null);

function getOrigin(side, align) {
    if (side === 'bottom' || side === 'top') {
        const vertical = side === 'bottom' ? 'top' : 'bottom';
        const horizontal =
            align === 'end' ? 'right' : align === 'center' ? 'center' : 'left';
        return `${vertical} ${horizontal}`;
    }

    const horizontal = side === 'right' ? 'left' : 'right';
    const vertical =
        align === 'end' ? 'bottom' : align === 'center' ? 'center' : 'top';
    return `${vertical} ${horizontal}`;
}

function mergeRefs(...refs) {
    return (node) => {
        refs.forEach((ref) => {
            if (!ref) return;
            if (typeof ref === 'function') {
                ref(node);
            } else {
                ref.current = node;
            }
        });
    };
}

function DropdownMenu({
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    children,
}) {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const triggerRef = useRef(null);
    const contentRef = useRef(null);

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : uncontrolledOpen;

    const setOpen = useCallback(
        (value) => {
            const nextValue = typeof value === 'function' ? value(open) : value;
            if (!isControlled) {
                setUncontrolledOpen(nextValue);
            }
            onOpenChange?.(nextValue);
        },
        [isControlled, open, onOpenChange]
    );

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event) => {
            const target = event.target;
            const clickedTrigger = triggerRef.current?.contains(target);
            const clickedContent = contentRef.current?.contains(target);

            if (!clickedTrigger && !clickedContent) {
                setOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, setOpen]);

    return (
        <DropdownMenuContext.Provider
            value={{ open, setOpen, triggerRef, contentRef }}
        >
            {children}
        </DropdownMenuContext.Provider>
    );
}

function DropdownMenuPortal({ children, container }) {
    if (typeof document === 'undefined') return null;
    return createPortal(children, container || document.body);
}

function DropdownMenuTrigger({ asChild, children, onClick, ref, ...props }) {
    const { open, setOpen, triggerRef } = useContext(DropdownMenuContext);

    const handleClick = (e) => {
        onClick?.(e);
        setOpen((prev) => !prev);
    };

    if (asChild && react.isValidElement(children)) {
        const childRef = children.props?.ref ?? children.ref;
        return react.cloneElement(children, {
            ...props,
            ref: mergeRefs(triggerRef, ref, childRef),
            'data-slot': 'dropdown-menu-trigger',
            'data-open': open ? '' : undefined,
            'aria-expanded': open,
            'aria-haspopup': 'menu',
            onClick: (e) => {
                children.props.onClick?.(e);
                handleClick(e);
            },
        });
    }

    return (
        <button
            ref={mergeRefs(triggerRef, ref)}
            type="button"
            data-slot="dropdown-menu-trigger"
            data-open={open ? '' : undefined}
            aria-expanded={open}
            aria-haspopup="menu"
            onClick={handleClick}
            {...props}
        >
            {children}
        </button>
    );
}

function DropdownMenuContent({
    className,
    align = 'start',
    alignOffset = 0,
    side = 'bottom',
    sideOffset = 4,
    avoidCollisions = true,
    collisionPadding = 8,
    container,
    style,
    children,
    ref,
    ...props
}) {
    const { open, triggerRef, contentRef } =
        react.useContext(DropdownMenuContext);
    const [layout, setLayout] = react.useState(null);

    const updatePosition = react.useCallback(() => {
        const triggerEl = triggerRef.current;
        const contentEl = contentRef.current;
        if (!triggerEl || !contentEl) return;

        const triggerRect = triggerEl.getBoundingClientRect();
        const contentRect = contentEl.getBoundingClientRect();
        const contentWidth = contentEl.offsetWidth || contentRect.width;
        const contentHeight = contentEl.offsetHeight || contentRect.height;
        const padding = collisionPadding;

        const spaceBelow = window.innerHeight - triggerRect.bottom - padding;
        const spaceAbove = triggerRect.top - padding;
        const spaceRight = window.innerWidth - triggerRect.right - padding;
        const spaceLeft = triggerRect.left - padding;

        let resolvedSide = side;

        if (avoidCollisions) {
            if (
                side === 'bottom' &&
                spaceBelow < contentHeight + sideOffset &&
                spaceAbove > spaceBelow
            ) {
                resolvedSide = 'top';
            } else if (
                side === 'top' &&
                spaceAbove < contentHeight + sideOffset &&
                spaceBelow > spaceAbove
            ) {
                resolvedSide = 'bottom';
            } else if (
                side === 'right' &&
                spaceRight < contentWidth + sideOffset &&
                spaceLeft > spaceRight
            ) {
                resolvedSide = 'left';
            } else if (
                side === 'left' &&
                spaceLeft < contentWidth + sideOffset &&
                spaceRight > spaceLeft
            ) {
                resolvedSide = 'right';
            }
        }

        let top = 0;
        let left = 0;

        if (resolvedSide === 'bottom') {
            top = triggerRect.bottom + sideOffset;
        } else if (resolvedSide === 'top') {
            top = triggerRect.top - contentHeight - sideOffset;
        } else if (resolvedSide === 'right') {
            left = triggerRect.right + sideOffset;
        } else if (resolvedSide === 'left') {
            left = triggerRect.left - contentWidth - sideOffset;
        }

        if (resolvedSide === 'bottom' || resolvedSide === 'top') {
            if (align === 'start') {
                left = triggerRect.left + alignOffset;
            } else if (align === 'center') {
                left =
                    triggerRect.left +
                    triggerRect.width / 2 -
                    contentWidth / 2 +
                    alignOffset;
            } else if (align === 'end') {
                left = triggerRect.right - contentWidth + alignOffset;
            }
        } else {
            if (align === 'start') {
                top = triggerRect.top + alignOffset;
            } else if (align === 'center') {
                top =
                    triggerRect.top +
                    triggerRect.height / 2 -
                    contentHeight / 2 +
                    alignOffset;
            } else if (align === 'end') {
                top = triggerRect.bottom - contentHeight + alignOffset;
            }
        }

        left = Math.max(
            padding,
            Math.min(left, window.innerWidth - contentWidth - padding)
        );
        top = Math.max(
            padding,
            Math.min(top, window.innerHeight - contentHeight - padding)
        );

        const availableHeight =
            resolvedSide === 'bottom'
                ? Math.max(0, spaceBelow - sideOffset)
                : resolvedSide === 'top'
                    ? Math.max(0, spaceAbove - sideOffset)
                    : Math.max(0, window.innerHeight - padding * 2);

        setLayout({
            top,
            left,
            resolvedSide,
            availableHeight,
            transformOrigin: getOrigin(resolvedSide, align),
        });
    }, [
        align,
        alignOffset,
        avoidCollisions,
        collisionPadding,
        side,
        sideOffset,
        triggerRef,
        contentRef,
    ]);

    react.useLayoutEffect(() => {
        if (!open) {
            setLayout(null);
            return;
        }

        updatePosition();

        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [open, updatePosition]);

    if (!open) return null;

    const isReady = Boolean(layout);
    const activeSide = layout?.resolvedSide ?? side;

    return (
        <DropdownMenuPortal container={container}>
            <div
                ref={mergeRefs(contentRef, ref)}
                role="menu"
                data-slot="dropdown-menu-content"
                data-state={isReady ? "open" : undefined}
                data-side={activeSide}
                style={{
                    position: "fixed",
                    top: isReady ? `${layout.top}px` : 0,
                    left: isReady ? `${layout.left}px` : 0,
                    visibility: isReady ? "visible" : "hidden",
                    opacity: isReady ? undefined : 0,
                    pointerEvents: isReady ? undefined : "none",
                    transitionProperty: "none",
                    "--radix-dropdown-menu-content-available-height": isReady
                        ? `${layout.availableHeight}px`
                        : undefined,
                    "--radix-dropdown-menu-content-transform-origin": isReady
                        ? layout.transformOrigin
                        : undefined,
                    ...style,
                }}
                className={cn(
                    "z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-x-hidden overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl shadow-slate-950/10 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 dark:border-slate-700/80 dark:bg-[#162036] dark:text-slate-100 dark:shadow-2xl dark:shadow-black/60",
                    className
                )}
                {...props}
            >
                {children}
            </div>
        </DropdownMenuPortal>
    );
}

function DropdownMenuGroup({ className, ...props }) {
    return (
        <div
            role="group"
            data-slot="dropdown-menu-group"
            className={cn("space-y-0.5", className)}
            {...props}
        />
    );
}

function DropdownMenuLabel({ className, inset, ...props }) {
    return (
        <div
            data-slot="dropdown-menu-label"
            data-inset={inset ? "" : undefined}
            className={cn(
                "px-2.5 py-1.5 text-xs font-semibold tracking-wide text-slate-500 select-none dark:text-slate-400 data-[inset]:pl-8",
                className
            )}
            {...props}
        />
    );
}

function DropdownMenuItem({
    className,
    inset,
    variant = 'default',
    disabled = false,
    onClick,
    ...props
}) {
    const { setOpen } = useContext(DropdownMenuContext);

    const handleClick = (e) => {
        if (disabled) return;
        onClick?.(e);
        setOpen(false);
    };

    return (
        <div
            role="menuitem"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            data-slot="dropdown-menu-item"
            data-inset={inset ? "" : undefined}
            data-variant={variant}
            data-disabled={disabled ? "" : undefined}
            onClick={handleClick}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleClick(e);
                }
            }}
            className={cn(
                "group/dropdown-menu-item relative flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-slate-700 outline-none select-none transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-white dark:focus:bg-slate-800/90 dark:focus:text-white data-[inset]:pl-8 data-[variant=destructive]:text-rose-600 data-[variant=destructive]:hover:bg-rose-50 data-[variant=destructive]:hover:text-rose-700 data-[variant=destructive]:focus:bg-rose-50 data-[variant=destructive]:focus:text-rose-700 dark:data-[variant=destructive]:text-rose-400 dark:data-[variant=destructive]:hover:bg-rose-950/50 dark:data-[variant=destructive]:hover:text-rose-300 dark:data-[variant=destructive]:focus:bg-rose-950/50 dark:data-[variant=destructive]:focus:text-rose-300 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-slate-500 hover:[&_svg]:text-slate-900 dark:[&_svg]:text-slate-400 dark:hover:[&_svg]:text-white data-[variant=destructive]:[&_svg]:text-rose-600 dark:data-[variant=destructive]:[&_svg]:text-rose-400",
                className
            )}
            {...props}
        />
    );
}

function DropdownMenuSub({ children }) {
    const [subOpen, setSubOpen] = useState(false);
    const subTriggerRef = useRef(null);

    return (
        <DropdownMenuSubContext.Provider
            value={{ subOpen, setSubOpen, subTriggerRef }}
        >
            <div
                data-slot="dropdown-menu-sub"
                className="relative"
                onMouseEnter={() => setSubOpen(true)}
                onMouseLeave={() => setSubOpen(false)}
            >
                {children}
            </div>
        </DropdownMenuSubContext.Provider>
    );
}

function DropdownMenuSubTrigger({
    className,
    inset,
    children,
    onClick,
    ref,
    ...props
}) {
    const { subOpen, setSubOpen, subTriggerRef } = useContext(
        DropdownMenuSubContext
    );

    return (
        <div
            ref={mergeRefs(subTriggerRef, ref)}
            role="menuitem"
            tabIndex={0}
            aria-haspopup="menu"
            aria-expanded={subOpen}
            data-slot="dropdown-menu-sub-trigger"
            data-inset={inset ? "" : undefined}
            data-open={subOpen ? "" : undefined}
            onClick={(e) => {
                onClick?.(e);
                setSubOpen((prev) => !prev);
            }}
            className={cn(
                "flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-slate-700 outline-none select-none transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:text-slate-900 data-[open]:bg-slate-100 data-[open]:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-white dark:focus:bg-slate-800/90 dark:focus:text-white dark:data-[open]:bg-slate-800/90 dark:data-[open]:text-white data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-slate-500 hover:[&_svg]:text-slate-900 data-[open]:[&_svg]:text-slate-900 dark:[&_svg]:text-slate-400 dark:hover:[&_svg]:text-white dark:data-[open]:[&_svg]:text-white",
                className
            )}
            {...props}
        >
            {children}
            <ChevronRight className="ml-auto size-4" />
        </div>
    );
}

function DropdownMenuSubContent({
    side = 'right',
    sideOffset = 2,
    avoidCollisions = true,
    collisionPadding = 8,
    className,
    style,
    ref,
    ...props
}) {
    const { subOpen, subTriggerRef } = useContext(DropdownMenuSubContext);
    const subContentRef = useRef(null);
    const [subLayout, setSubLayout] = useState(null);

    react.useLayoutEffect(() => {
        if (!subOpen) {
            setSubLayout(null);
            return;
        }

        const triggerEl = subTriggerRef.current;
        const contentEl = subContentRef.current;
        if (!triggerEl || !contentEl) return;

        const triggerRect = triggerEl.getBoundingClientRect();
        const contentWidth =
            contentEl.offsetWidth || contentEl.getBoundingClientRect().width;
        const contentHeight =
            contentEl.offsetHeight || contentEl.getBoundingClientRect().height;

        const spaceRight = window.innerWidth - triggerRect.right - collisionPadding;
        const spaceLeft = triggerRect.left - collisionPadding;

        let resolvedSide = side;
        if (avoidCollisions) {
            if (
                side === 'right' &&
                spaceRight < contentWidth + sideOffset &&
                spaceLeft > spaceRight
            ) {
                resolvedSide = 'left';
            } else if (
                side === 'left' &&
                spaceLeft < contentWidth + sideOffset &&
                spaceRight > spaceLeft
            ) {
                resolvedSide = 'right';
            }
        }

        let topOffset = 0;
        if (avoidCollisions) {
            const overflowBottom =
                triggerRect.top +
                contentHeight -
                (window.innerHeight - collisionPadding);
            if (overflowBottom > 0) {
                topOffset = -Math.min(
                    overflowBottom,
                    triggerRect.top - collisionPadding
                );
            }
        }

        setSubLayout({ resolvedSide, topOffset });
    }, [
        subOpen,
        side,
        sideOffset,
        avoidCollisions,
        collisionPadding,
        subTriggerRef,
    ]);

    if (!subOpen) return null;

    const activeSide = subLayout?.resolvedSide ?? side;

    return (
        <div
            ref={mergeRefs(subContentRef, ref)}
            role="menu"
            data-slot="dropdown-menu-sub-content"
            data-open=""
            data-side={activeSide}
            style={{
                top: subLayout ? `${subLayout.topOffset}px` : 0,
                marginLeft: activeSide === "right" ? sideOffset : undefined,
                marginRight: activeSide === "left" ? sideOffset : undefined,
                visibility: subLayout ? "visible" : "hidden",
                ...style,
            }}
            className={cn(
                "absolute z-50 w-auto min-w-[8rem] rounded-xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl shadow-slate-950/10 data-[side=left]:right-full data-[side=right]:left-full data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95 dark:border-slate-700/80 dark:bg-[#162036] dark:text-slate-100 dark:shadow-2xl dark:shadow-black/60",
                className
            )}
            {...props}
        />
    );
}

function DropdownMenuCheckboxItem({
    className,
    children,
    checked = false,
    onCheckedChange,
    disabled = false,
    inset,
    onClick,
    ...props
}) {
    const { setOpen } = useContext(DropdownMenuContext);

    const handleClick = (e) => {
        if (disabled) return;
        onCheckedChange?.(!checked);
        onClick?.(e);
        setOpen(false);
    };

    return (
        <div
            role="menuitemcheckbox"
            tabIndex={disabled ? -1 : 0}
            aria-checked={checked}
            aria-disabled={disabled}
            data-slot="dropdown-menu-checkbox-item"
            data-inset={inset ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            onClick={handleClick}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleClick(e);
                }
            }}
            className={cn(
                "relative flex cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-8 pl-2.5 text-sm text-slate-700 outline-none select-none transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-white dark:focus:bg-slate-800/90 dark:focus:text-white data-[inset]:pl-8 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className
            )}
            {...props}
        >
            <span
                className="pointer-events-none absolute right-2.5 flex items-center justify-center text-indigo-600 dark:text-indigo-400"
                data-slot="dropdown-menu-checkbox-item-indicator"
            >
                {checked && <Check className="size-4 stroke-[2.5]" />}
            </span>
            {children}
        </div>
    );
}

function DropdownMenuRadioGroup({ value, onValueChange, children, ...props }) {
    return (
        <DropdownMenuRadioContext.Provider value={{ value, onValueChange }}>
            <div role="group" data-slot="dropdown-menu-radio-group" {...props}>
                {children}
            </div>
        </DropdownMenuRadioContext.Provider>
    );
}

function DropdownMenuRadioItem({
    className,
    children,
    value,
    disabled = false,
    inset,
    onClick,
    ...props
}) {
    const { setOpen } = useContext(DropdownMenuContext);
    const radioContext = useContext(DropdownMenuRadioContext);
    const isSelected = radioContext?.value === value;

    const handleClick = (e) => {
        if (disabled) return;
        radioContext?.onValueChange?.(value);
        onClick?.(e);
        setOpen(false);
    };

    return (
        <div
            role="menuitemradio"
            tabIndex={disabled ? -1 : 0}
            aria-checked={isSelected}
            aria-disabled={disabled}
            data-slot="dropdown-menu-radio-item"
            data-inset={inset ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            onClick={handleClick}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleClick(e);
                }
            }}
            className={cn(
                "relative flex cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-8 pl-2.5 text-sm text-slate-700 outline-none select-none transition-colors hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100 focus:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-white dark:focus:bg-slate-800/90 dark:focus:text-white data-[inset]:pl-8 data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className
            )}
            {...props}
        >
            <span
                className="pointer-events-none absolute right-2.5 flex items-center justify-center text-indigo-600 dark:text-indigo-400"
                data-slot="dropdown-menu-radio-item-indicator"
            >
                {isSelected && <Check className="size-4 stroke-[2.5]" />}
            </span>
            {children}
        </div>
    );
}

function DropdownMenuSeparator({ className, ...props }) {
    return (
        <div
            role="separator"
            data-slot="dropdown-menu-separator"
            className={cn(
                "-mx-1 my-1 h-px shrink-0 bg-slate-200 dark:bg-slate-700/80",
                className
            )}
            {...props}
        />
    );
}

function DropdownMenuShortcut({ className, ...props }) {
    return (
        <span
            data-slot="dropdown-menu-shortcut"
            className={cn(
                "ml-auto text-xs tracking-widest text-slate-400 transition-colors group-hover/dropdown-menu-item:text-slate-700 group-focus/dropdown-menu-item:text-slate-700 dark:text-slate-500 dark:group-hover/dropdown-menu-item:text-slate-200 dark:group-focus/dropdown-menu-item:text-slate-200",
                className
            )}
            {...props}
        />
    );
}

export {
    DropdownMenu,
    DropdownMenuPortal,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
};
