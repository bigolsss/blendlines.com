"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, X, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface TooltipStep {
  id: string;
  title: string;
  content: string;
  targetSelector: string;
  position?: "top" | "bottom" | "left" | "right" | "center" | "auto";
  action?: "click" | "drag" | "wait" | "manual";
  waitForSelector?: string;
  highlightElement?: boolean;
  onBeforeShow?: () => void;
  onAfterShow?: () => void;
  onComplete?: () => void;
}

interface TooltipSystemProps {
  steps: TooltipStep[];
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
  currentStepIndex?: number;
  onStepChange?: (index: number) => void;
}

interface TooltipPosition {
  top: number;
  left: number;
  arrowPosition: "top" | "bottom" | "left" | "right";
  arrowOffset: number;
}

export function TooltipSystem({
  steps,
  isActive,
  onComplete,
  onSkip,
  currentStepIndex = 0,
  onStepChange,
}: TooltipSystemProps) {
  const [activeStepIndex, setActiveStepIndex] = useState(currentStepIndex);
  const [tooltipPosition, setTooltipPosition] =
    useState<TooltipPosition | null>(null);
  const [isWaitingForAction, setIsWaitingForAction] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  const lastBeforeShowStepIdRef = useRef<string | null>(null);

  const currentStep = steps[activeStepIndex];

  // Reset one-time hooks when activation changes
  useEffect(() => {
    if (!isActive) {
      lastBeforeShowStepIdRef.current = null;
    } else {
      // Fresh activation: allow welcome step to run its hook again
      lastBeforeShowStepIdRef.current = null;
    }
  }, [isActive]);

  // Keep internal index in sync with external
  useEffect(() => {
    if (
      typeof currentStepIndex === "number" &&
      currentStepIndex !== activeStepIndex
    ) {
      setActiveStepIndex(currentStepIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStepIndex]);

  // Calculate tooltip position based on target element
  const calculatePosition = useCallback(
    (
      targetElement: Element,
      preferredPosition: string = "auto"
    ): TooltipPosition => {
      const targetRect = targetElement.getBoundingClientRect();
      const tooltipElement = tooltipRef.current;
      if (!tooltipElement) {
        return { top: 0, left: 0, arrowPosition: "bottom", arrowOffset: 0 };
      }

      const tooltipRect = tooltipElement.getBoundingClientRect();
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };

      const spacing = 12; // Space between tooltip and target

      let position: TooltipPosition;

      // Auto-determine best position if not specified
      if (preferredPosition === "auto") {
        const spaceAbove = targetRect.top;
        const spaceBelow = viewport.height - targetRect.bottom;
        const spaceRight = viewport.width - targetRect.right;

        if (spaceBelow >= tooltipRect.height + spacing) {
          preferredPosition = "bottom";
        } else if (spaceAbove >= tooltipRect.height + spacing) {
          preferredPosition = "top";
        } else if (spaceRight >= tooltipRect.width + spacing) {
          preferredPosition = "right";
        } else {
          preferredPosition = "left";
        }
      }

      switch (preferredPosition) {
        case "bottom":
          position = {
            top: targetRect.bottom + spacing,
            left:
              targetRect.left + targetRect.width / 2 - tooltipRect.width / 2,
            arrowPosition: "top",
            arrowOffset: 50,
          };
          break;
        case "top":
          position = {
            top: targetRect.top - tooltipRect.height - spacing,
            left:
              targetRect.left + targetRect.width / 2 - tooltipRect.width / 2,
            arrowPosition: "bottom",
            arrowOffset: 50,
          };
          break;
        case "right":
          position = {
            top:
              targetRect.top + targetRect.height / 2 - tooltipRect.height / 2,
            left: targetRect.right + spacing,
            arrowPosition: "left",
            arrowOffset: 50,
          };
          break;
        case "left":
          position = {
            top:
              targetRect.top + targetRect.height / 2 - tooltipRect.height / 2,
            left: targetRect.left - tooltipRect.width - spacing,
            arrowPosition: "right",
            arrowOffset: 50,
          };
          break;
        case "center":
          // Ensure viewport dimensions are valid
          const safeViewport = {
            width: Math.max(viewport.width, 320), // Minimum viewport width
            height: Math.max(viewport.height, 568), // Minimum viewport height
          };
          position = {
            top: Math.max(
              spacing,
              safeViewport.height / 2 - tooltipRect.height / 2
            ),
            left: Math.max(
              spacing,
              safeViewport.width / 2 - tooltipRect.width / 2
            ),
            arrowPosition: "bottom",
            arrowOffset: -1, // Hide arrow for center position
          };
          break;
        default:
          position = {
            top: targetRect.bottom + spacing,
            left: targetRect.left,
            arrowPosition: "top",
            arrowOffset: 20,
          };
      }

      // Keep tooltip within viewport
      if (position.left < spacing) {
        const offset = spacing - position.left;
        position.left = spacing;
        if (
          position.arrowPosition === "top" ||
          position.arrowPosition === "bottom"
        ) {
          position.arrowOffset = Math.max(10, position.arrowOffset - offset);
        }
      } else if (position.left + tooltipRect.width > viewport.width - spacing) {
        const offset =
          position.left + tooltipRect.width - (viewport.width - spacing);
        position.left = viewport.width - tooltipRect.width - spacing;
        if (
          position.arrowPosition === "top" ||
          position.arrowPosition === "bottom"
        ) {
          position.arrowOffset = Math.min(90, position.arrowOffset + offset);
        }
      }

      if (position.top < spacing) {
        position.top = spacing;
      } else if (
        position.top + tooltipRect.height >
        viewport.height - spacing
      ) {
        position.top = viewport.height - tooltipRect.height - spacing;
      }

      return position;
    },
    []
  );

  // Update tooltip position when step changes
  useEffect(() => {
    if (!isActive || !currentStep) return;

    const updatePosition = () => {
      const targetElement = document.querySelector(currentStep.targetSelector);
      if (targetElement) {
        const position = calculatePosition(targetElement, currentStep.position);
        setTooltipPosition(position);
      }
    };

    // Execute onBeforeShow once per step id while active
    if (
      currentStep.onBeforeShow &&
      lastBeforeShowStepIdRef.current !== currentStep.id
    ) {
      lastBeforeShowStepIdRef.current = currentStep.id;
      currentStep.onBeforeShow();
    }

    // Small delay to ensure DOM is ready, with retry mechanism
    const updatePositionWithRetry = (attempts = 0) => {
      const targetElement = document.querySelector(currentStep.targetSelector);
      const tooltipElement = tooltipRef.current;

      if (targetElement && tooltipElement && attempts < 5) {
        updatePosition();
      } else if (attempts < 5) {
        // Retry with exponential backoff
        setTimeout(
          () => updatePositionWithRetry(attempts + 1),
          50 * Math.pow(2, attempts)
        );
      }
    };

    const timer = setTimeout(() => updatePositionWithRetry(), 50);

    // Execute onAfterShow callback
    if (currentStep.onAfterShow) {
      setTimeout(currentStep.onAfterShow, 150);
    }

    // Listen for resize events to reposition tooltip
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
    };
  }, [activeStepIndex, currentStep, isActive, calculatePosition]);

  // Additional position update when tooltip becomes visible
  useEffect(() => {
    if (!isActive || !currentStep || !tooltipPosition) return;

    const ensureCorrectPosition = () => {
      const tooltipElement = tooltipRef.current;
      const targetElement = document.querySelector(currentStep.targetSelector);

      if (tooltipElement && targetElement) {
        // Force a position recalculation after the tooltip is definitely rendered
        requestAnimationFrame(() => {
          const position = calculatePosition(
            targetElement,
            currentStep.position
          );
          setTooltipPosition(position);
        });
      }
    };

    // Small delay to ensure the tooltip is rendered
    const timer = setTimeout(ensureCorrectPosition, 100);
    return () => clearTimeout(timer);
  }, [tooltipPosition, currentStep, isActive, calculatePosition]);

  // Set up action listeners based on step requirements
  useEffect(() => {
    if (!isActive || !currentStep) return;

    const handleStepAction = () => {
      if (currentStep.onComplete) {
        currentStep.onComplete();
      }
      nextStep();
    };

    if (currentStep.action === "click") {
      const targetElement = document.querySelector(currentStep.targetSelector);
      if (targetElement) {
        setIsWaitingForAction(true);
        const handleClick = () => {
          setIsWaitingForAction(false);
          setTimeout(handleStepAction, 300); // Small delay for user feedback
        };
        targetElement.addEventListener("click", handleClick, { once: true });
        return () => targetElement.removeEventListener("click", handleClick);
      }
    } else if (currentStep.action === "wait" && currentStep.waitForSelector) {
      setIsWaitingForAction(true);

      // Watch for the appearance of the wait selector
      const checkForElement = () => {
        const waitElement = document.querySelector(
          currentStep.waitForSelector!
        );
        if (waitElement) {
          setIsWaitingForAction(false);
          handleStepAction();
          return true;
        }
        return false;
      };

      // Check immediately
      if (!checkForElement()) {
        // Set up MutationObserver to watch for DOM changes
        observerRef.current = new MutationObserver(() => {
          checkForElement();
        });

        observerRef.current.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "style"],
        });
      }

      return () => {
        if (observerRef.current) {
          observerRef.current.disconnect();
        }
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStepIndex, currentStep, isActive]);

  // Highlight target element
  useEffect(() => {
    if (!isActive || !currentStep || !currentStep.highlightElement) return;

    const targetElement = document.querySelector(
      currentStep.targetSelector
    ) as HTMLElement;
    if (targetElement) {
      // Create highlight overlay
      const highlight = document.createElement("div");
      highlight.className = "tooltip-highlight-overlay";
      highlight.style.cssText = `
        position: fixed;
        background: rgba(59, 130, 246, 0.1);
        border: 2px solid #3b82f6;
        border-radius: 8px;
        pointer-events: none;
        z-index: 9998;
        transition: all 0.3s ease;
        animation: highlightPulse 2s infinite;
      `;

      const updateHighlight = () => {
        const rect = targetElement.getBoundingClientRect();
        highlight.style.top = `${rect.top - 4}px`;
        highlight.style.left = `${rect.left - 4}px`;
        highlight.style.width = `${rect.width + 8}px`;
        highlight.style.height = `${rect.height + 8}px`;
      };

      updateHighlight();
      document.body.appendChild(highlight);

      // Update highlight on scroll/resize
      const handleUpdate = () => updateHighlight();
      window.addEventListener("scroll", handleUpdate);
      window.addEventListener("resize", handleUpdate);

      return () => {
        document.body.removeChild(highlight);
        window.removeEventListener("scroll", handleUpdate);
        window.removeEventListener("resize", handleUpdate);
      };
    }
  }, [activeStepIndex, currentStep, isActive]);

  const nextStep = () => {
    if (activeStepIndex < steps.length - 1) {
      const newIndex = activeStepIndex + 1;
      setActiveStepIndex(newIndex);
      if (onStepChange) onStepChange(newIndex);
    } else {
      onComplete();
    }
  };

  const skipTour = () => {
    onSkip();
  };

  if (!isActive || !currentStep) return null;

  const tooltip = (
    <div
      ref={tooltipRef}
      className="fixed z-[9999] w-[min(360px,calc(100vw-24px))] rounded-xl border border-border bg-card text-card-foreground shadow-2xl"
      style={{
        top: `${tooltipPosition?.top ?? -9999}px`,
        left: `${tooltipPosition?.left ?? -9999}px`,
        visibility: tooltipPosition ? "visible" : "hidden",
      }}>
      {/* Arrow */}
      {tooltipPosition && tooltipPosition.arrowOffset !== -1 && (
        <div
          className={`absolute h-3.5 w-3.5 rotate-45 border-border bg-card ${
            tooltipPosition.arrowPosition === "top"
              ? "-top-2 border-l border-t"
              : tooltipPosition.arrowPosition === "bottom"
              ? "-bottom-2 border-r border-b"
              : tooltipPosition.arrowPosition === "left"
              ? "-left-2 border-l border-b"
              : "-right-2 border-r border-t"
          }`}
          style={{
            [tooltipPosition.arrowPosition === "top" ||
            tooltipPosition.arrowPosition === "bottom"
              ? "left"
              : "top"]: `${tooltipPosition.arrowOffset}%`,
          }}
        />
      )}

      {/* Content */}
      <div className="relative rounded-xl bg-card p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-foreground">
              {currentStep.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {currentStep.content}
            </p>
          </div>
          <button
            type="button"
            onClick={skipTour}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            aria-label="Close tooltip">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full ${
                  index === activeStepIndex
                    ? "bg-[var(--brand)]"
                    : index < activeStepIndex
                    ? "bg-[var(--chart-3)]"
                    : "bg-muted-foreground/30"
                }`}
              />
            ))}
            <span className="ml-2 text-xs tabular-nums text-muted-foreground">
              {activeStepIndex + 1}/{steps.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              onClick={skipTour}
              variant="ghost"
              size="sm"
              className="h-9 text-xs text-muted-foreground hover:text-foreground">
              <SkipForward className="mr-1 h-3 w-3" />
              Skip
            </Button>

            {currentStep.action === "manual" ? (
              <Button
                type="button"
                onClick={nextStep}
                size="sm"
                className="h-9 bg-primary text-xs text-primary-foreground hover:opacity-90">
                {activeStepIndex === steps.length - 1 ? "Done" : "Next"}
                <ChevronRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            ) : isWaitingForAction ? (
              <div className="flex items-center gap-2 rounded bg-secondary px-3 py-1.5 text-xs text-muted-foreground">
                <div className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--brand)] border-t-transparent" />
                Waiting...
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(tooltip, document.body);
}

// CSS for highlight animation - inject once
if (typeof window !== "undefined") {
  const styleId = "tooltip-system-styles";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      @keyframes highlightPulse {
        0%, 100% { 
          opacity: 0.3; 
          transform: scale(1);
        }
        50% { 
          opacity: 0.6; 
          transform: scale(1.02);
        }
      }
      
      .tooltip-highlight-overlay {
        box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
      }
    `;
    document.head.appendChild(style);
  }
}
