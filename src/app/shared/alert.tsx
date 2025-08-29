"use client";
import { ReactNode } from "react";

type Variant = "success" | "error" | "info" | "warning";

const stylesByVariant: Record<Variant, string> = {
    success: "bg-green-50 border-green-300 text-green-800 hover:bg-green-100",
    error: "bg-red-50 border-red-300 text-red-800 hover:bg-red-100",
    info: "bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100",
    warning:
        "bg-yellow-50 border-yellow-300 text-yellow-800 hover:bg-yellow-100",
};

interface AlertProps {
    variant?: Variant;
    children: ReactNode;
    onClose?: () => void; // If onClose, alert is clickable
    fullWidth?: boolean;
    role?: "status" | "alert";
}

export default function Alert({
    variant = "info",
    children,
    onClose,
    fullWidth = true,
    role = "status",
}: AlertProps) {
    const base =
        "rounded border px-3 py-2 text-sm " +
        (fullWidth ? "w-full " : "") +
        stylesByVariant[variant];

    if (onClose) {
        return (
            <button
                type="button"
                onClick={onClose}
                className={base + " text-left cursor-pointer"}
                aria-live={role === "alert" ? "assertive" : "polite"}
                role={role}
            >
                {children}
            </button>
        );
    }

    return (
        <div className={base} role={role} aria-live="polite">
            {children}
        </div>
    );
}
