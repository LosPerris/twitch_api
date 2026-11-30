import {
  AlertCircle,
  Bell,
  Check,
  Info,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";
import type { Transition } from "framer-motion";
import type { ToastPosition, ToastStatus } from "./animatedToastTypes";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

export const STACK_SPRING: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

export const EASE_OUT: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

export const CONTENT_TRANSITION = {
  duration: 0.28,
  ease: EASE_OUT,
};

export const STATUS_ICON: Record<ToastStatus, LucideIcon> = {
  neutral: Bell,
  info: Info,
  loading: LoaderCircle,
  success: Check,
  error: AlertCircle,
};

export const STATUS_CLASS: Record<ToastStatus, string> = {
  neutral: "text-text-muted bg-white/5",
  info: "text-primary bg-primary/10",
  loading: "text-primary bg-primary/10",
  success: "text-emerald-400 bg-emerald-500/10",
  error: "text-rose-400 bg-rose-500/10",
};

export const POSITION_CLASS: Record<ToastPosition, string> = {
  "top-left": "left-4 top-4",
  "top-center": "left-1/2 top-4 -translate-x-1/2",
  "top-right": "right-4 top-4",
  "bottom-left": "bottom-6 left-4",
  "bottom-center": "bottom-6 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-6 right-4",
};
