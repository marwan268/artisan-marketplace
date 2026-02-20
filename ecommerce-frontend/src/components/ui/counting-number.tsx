import {
  type ComponentProps,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface CountingNumberProps extends ComponentProps<"span"> {
  value: number;
  duration?: number;
  start?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  animateOnInView?: boolean;
  inViewThreshold?: number;
}

function CountingNumber({
  value,
  duration = 1200,
  start = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  animateOnInView = true,
  inViewThreshold = 0.3,
  className,
  ...props
}: CountingNumberProps) {
  const [displayValue, setDisplayValue] = useState(start);
  const [isInView, setIsInView] = useState(!animateOnInView);
  const elementRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!animateOnInView) {
      setIsInView(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: inViewThreshold },
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, [animateOnInView, inViewThreshold]);

  useEffect(() => {
    if (!isInView) return;

    let frameId = 0;
    const startTime = performance.now();

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (value - start) * eased;

      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [duration, isInView, start, value]);

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [decimals],
  );

  return (
    <span ref={elementRef} className={cn(className)} {...props}>
      {prefix}
      {formatter.format(displayValue)}
      {suffix}
    </span>
  );
}

export { CountingNumber };
