import { useRef, useState, type PointerEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalculator,
  faDeleteLeft,
  faGrip,
  faMicrophone,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

import { useTheme } from "../context/ThemeContext";
import { useCalculator } from "../context/CalculatorContext";

function FloatingCalculator() {
  const { isDark } = useTheme();
  const { isCalculatorOpen, closeCalculator } = useCalculator();

  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");

  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  });

  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef({
    mouseX: 0,
    mouseY: 0,
    startX: 0,
    startY: 0,
  });

  if (!isCalculatorOpen) {
    return null;
  }

  /* =========================================================
     CALCULATOR LOGIC
  ========================================================= */

  const appendValue = (value: string) => {
    if (display === "Error") {
      setDisplay(value);
      setExpression(value);
      return;
    }

    if (
      display === "0" &&
      ![".", "+", "-", "*", "/"].includes(value)
    ) {
      setDisplay(value);
      setExpression(value);
      return;
    }

    setDisplay((current) => current + value);
    setExpression((current) => current + value);
  };

  const clearCalculator = () => {
    setDisplay("0");
    setExpression("");
  };

  const deleteLast = () => {
    if (display === "Error") {
      clearCalculator();
      return;
    }

    const nextDisplay = display.slice(0, -1);

    setDisplay(nextDisplay || "0");
    setExpression(nextDisplay || "");
  };

  const toggleSign = () => {
    const value = Number(display);

    if (!Number.isFinite(value) || value === 0) {
      return;
    }

    const result = -value;
    const formatted = String(result);

    setDisplay(formatted);
    setExpression(formatted);
  };

  const applyPercentage = () => {
    const value = Number(display);

    if (!Number.isFinite(value)) {
      return;
    }

    const result = value / 100;
    const formatted = Number(result.toFixed(10)).toString();

    setDisplay(formatted);
    setExpression(formatted);
  };

  const calculate = () => {
    try {
      const sanitized = expression
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/π/g, String(Math.PI));

      if (
        !sanitized ||
        !/^[0-9+\-*/().%\s]+$/.test(sanitized)
      ) {
        throw new Error("Invalid expression");
      }

      const result = Function(
        `"use strict"; return (${sanitized})`
      )();

      if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
      }

      const formatted = Number(result.toFixed(10)).toString();

      setDisplay(formatted);
      setExpression(formatted);
    } catch {
      setDisplay("Error");
      setExpression("");
    }
  };

  /* =========================================================
     DRAGGING
  ========================================================= */

  const startDragging = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    setIsDragging(true);

    dragStart.current = {
      mouseX: event.clientX,
      mouseY: event.clientY,
      startX: position.x,
      startY: position.y,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const dragCalculator = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (!isDragging) {
      return;
    }

    const deltaX =
      event.clientX - dragStart.current.mouseX;

    const deltaY =
      event.clientY - dragStart.current.mouseY;

    setPosition({
      x: dragStart.current.startX + deltaX,
      y: dragStart.current.startY + deltaY,
    });
  };

  const stopDragging = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    setIsDragging(false);

    try {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    } catch {
      // Pointer capture may already be released.
    }
  };

  /* =========================================================
     BUTTON STYLES
  ========================================================= */

  const baseButton =
    "relative flex h-[52px] items-center justify-center overflow-hidden rounded-[17px] text-[17px] font-medium transition-all duration-150 active:scale-[0.94]";

  /*
   * Deep glossy number buttons
   *
   * The important part here is the combination of:
   * - bright top gradient
   * - dark lower gradient
   * - inset top highlight
   * - inset bottom shadow
   */
  const numberButton = isDark
    ? "border-white/[0.09] bg-gradient-to-br from-[#454951] via-[#292d34] to-[#171a1f] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_3px_5px_rgba(255,255,255,0.05),inset_0_-7px_12px_rgba(0,0,0,0.48),0_5px_10px_rgba(0,0,0,0.28)] hover:from-[#4c5058] hover:via-[#30343b] hover:to-[#1b1e23]"
    : "border-white/90 bg-gradient-to-br from-white via-[#e8ebef] to-[#cdd2d9] text-slate-700 shadow-[inset_0_1px_2px_rgba(255,255,255,1),inset_0_3px_5px_rgba(255,255,255,0.75),inset_0_-7px_12px_rgba(100,116,139,0.24),0_5px_10px_rgba(15,23,42,0.12)] hover:from-white hover:via-[#edf0f3] hover:to-[#d5d9df]";

  /*
   * Function buttons
   * C / +/- / %
   */
  const functionButton = isDark
    ? "border-white/[0.11] bg-gradient-to-br from-[#50545c] via-[#30343b] to-[#191c21] text-white shadow-[inset_0_1px_2px_rgba(255,255,255,0.25),inset_0_4px_7px_rgba(255,255,255,0.06),inset_0_-8px_14px_rgba(0,0,0,0.52),0_5px_11px_rgba(0,0,0,0.30)] hover:from-[#585c64] hover:via-[#363a42] hover:to-[#1d2025]"
    : "border-white bg-gradient-to-br from-white via-[#eef0f3] to-[#cdd2d8] text-slate-600 shadow-[inset_0_1px_2px_rgba(255,255,255,1),inset_0_4px_7px_rgba(255,255,255,0.8),inset_0_-8px_14px_rgba(100,116,139,0.22),0_5px_11px_rgba(15,23,42,0.11)] hover:from-white hover:via-[#f1f3f5] hover:to-[#d5d9df]";

  /*
   * Deep glossy orange operator buttons
   */
  const operatorButton =
    "relative overflow-hidden border border-orange-300/60 bg-gradient-to-br from-[#ffb347] via-[#ff8c16] to-[#e76500] text-white shadow-[inset_0_1px_2px_rgba(255,255,255,0.48),inset_0_4px_7px_rgba(255,255,255,0.10),inset_0_-9px_15px_rgba(145,45,0,0.48),0_7px_18px_rgba(249,115,22,0.38)] hover:from-[#ffc05d] hover:via-[#ff941c] hover:to-[#ed7000]";

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      <div
        className="pointer-events-auto absolute bottom-6 right-6"
        style={{
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
      >
        {/* =================================================
            CALCULATOR GLASS BODY
        ================================================= */}

        <div
          className={`relative w-[310px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[30px] border backdrop-blur-3xl transition-all duration-300 ${
            isDark
              ? "border-white/15 bg-gradient-to-br from-[#343942]/95 via-[#191c22]/97 to-[#0e1014]/98 shadow-[0_30px_90px_rgba(0,0,0,0.72),inset_0_1px_1px_rgba(255,255,255,0.18)]"
              : "border-white/90 bg-gradient-to-br from-white/95 via-[#f3f5f8]/96 to-[#dfe3e9]/95 shadow-[0_30px_90px_rgba(15,23,42,0.25),inset_0_1px_1px_rgba(255,255,255,0.95)]"
          }`}
        >
          {/* =================================================
              LARGE GLASS REFLECTION
          ================================================= */}

          <div
            className={`pointer-events-none absolute -left-20 -top-28 h-64 w-72 rotate-[-18deg] rounded-full blur-3xl ${
              isDark
                ? "bg-white/[0.09]"
                : "bg-white/70"
            }`}
          />

          {/* =================================================
              SECONDARY GLASS REFLECTION
          ================================================= */}

          <div
            className={`pointer-events-none absolute right-[-90px] top-[180px] h-48 w-48 rounded-full blur-3xl ${
              isDark
                ? "bg-cyan-300/[0.04]"
                : "bg-blue-200/30"
            }`}
          />

          {/* Top glass edge */}

          <div
            className={`pointer-events-none absolute inset-x-8 top-0 h-px ${
              isDark
                ? "bg-white/30"
                : "bg-white"
            }`}
          />

          {/* =================================================
              HEADER / DRAG HANDLE
          ================================================= */}

          <div
            onPointerDown={startDragging}
            onPointerMove={dragCalculator}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            className="relative z-10 flex cursor-move items-center justify-between px-5 pb-2 pt-4 select-none"
          >
            {/* Microphone */}

            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border ${
                isDark
                  ? "border-white/[0.08] bg-white/[0.12] text-slate-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_4px_10px_rgba(0,0,0,0.18)]"
                  : "border-white/90 bg-white/70 text-slate-500 shadow-[inset_0_1px_2px_rgba(255,255,255,1),0_4px_10px_rgba(15,23,42,0.08)]"
              }`}
            >
              <FontAwesomeIcon
                icon={faMicrophone}
                className="text-sm"
              />
            </div>

            {/* Header controls */}

            <div className="flex items-center gap-1">
              <div
                className={`mr-1 flex h-8 w-8 items-center justify-center ${
                  isDark
                    ? "text-slate-500"
                    : "text-slate-400"
                }`}
              >
                <FontAwesomeIcon
                  icon={faGrip}
                  className="text-xs"
                />
              </div>

              <button
                type="button"
                onPointerDown={(event) =>
                  event.stopPropagation()
                }
                onClick={closeCalculator}
                aria-label="Close calculator"
                title="Close calculator"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                  isDark
                    ? "text-slate-400 hover:bg-white/10 hover:text-white"
                    : "text-slate-500 hover:bg-white hover:text-slate-800"
                }`}
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
          </div>

          {/* =================================================
              DISPLAY
          ================================================= */}

          <div className="relative z-10 px-5 pb-4 pt-1">
            <div
              className={`relative min-h-[108px] overflow-hidden rounded-[22px] border px-4 py-3 text-right ${
                isDark
                  ? "border-white/[0.08] bg-white/[0.035] shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),inset_0_-12px_25px_rgba(0,0,0,0.12)]"
                  : "border-white/80 bg-white/35 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),inset_0_-12px_25px_rgba(148,163,184,0.08)]"
              }`}
            >
              {/* Display reflection */}

              <div
                className={`pointer-events-none absolute left-[-30px] top-[-45px] h-24 w-44 rotate-[-15deg] rounded-full blur-2xl ${
                  isDark
                    ? "bg-white/[0.07]"
                    : "bg-white/70"
                }`}
              />

              <div className="relative z-10">
                {/* Previous expression */}

                <p
                  className={`mb-2 h-5 truncate text-sm ${
                    isDark
                      ? "text-slate-500"
                      : "text-slate-400"
                  }`}
                >
                  {expression}
                </p>

                {/* Main value */}

                <p
                  className={`overflow-x-auto whitespace-nowrap text-[46px] font-light tracking-tight ${
                    isDark
                      ? "text-white"
                      : "text-slate-700"
                  }`}
                >
                  {display}
                </p>
              </div>
            </div>

            {/* =================================================
                KEYPAD
            ================================================= */}

            <div className="mt-4 grid grid-cols-4 gap-2.5">
              {/* =================================================
                  ROW 1
              ================================================= */}

              <button
                type="button"
                onClick={clearCalculator}
                className={`${baseButton} ${functionButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
              >
                C
              </button>

              <button
                type="button"
                onClick={toggleSign}
                className={`${baseButton} ${functionButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
              >
                +/−
              </button>

              <button
                type="button"
                onClick={applyPercentage}
                className={`${baseButton} ${functionButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
              >
                %
              </button>

              <button
                type="button"
                onClick={() => appendValue("/")}
                className={`${baseButton} ${operatorButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[2px] before:rounded-full before:bg-white/55`}
              >
                ÷
              </button>

              {/* =================================================
                  ROW 2
              ================================================= */}

              {["7", "8", "9"].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => appendValue(value)}
                  className={`${baseButton} ${numberButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
                >
                  {value}
                </button>
              ))}

              <button
                type="button"
                onClick={() => appendValue("*")}
                className={`${baseButton} ${operatorButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[2px] before:rounded-full before:bg-white/55`}
              >
                ×
              </button>

              {/* =================================================
                  ROW 3
              ================================================= */}

              {["4", "5", "6"].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => appendValue(value)}
                  className={`${baseButton} ${numberButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
                >
                  {value}
                </button>
              ))}

              <button
                type="button"
                onClick={() => appendValue("-")}
                className={`${baseButton} ${operatorButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[2px] before:rounded-full before:bg-white/55`}
              >
                −
              </button>

              {/* =================================================
                  ROW 4
              ================================================= */}

              {["1", "2", "3"].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => appendValue(value)}
                  className={`${baseButton} ${numberButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
                >
                  {value}
                </button>
              ))}

              <button
                type="button"
                onClick={() => appendValue("+")}
                className={`${baseButton} ${operatorButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[2px] before:rounded-full before:bg-white/55`}
              >
                +
              </button>

              {/* =================================================
                  ROW 5
              ================================================= */}

              <button
                type="button"
                onClick={() => appendValue("0")}
                className={`${baseButton} col-span-2 ${numberButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
              >
                0
              </button>

              <button
                type="button"
                onClick={() => appendValue(".")}
                className={`${baseButton} ${numberButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[1px] before:rounded-full before:bg-white/25`}
              >
                .
              </button>

              <button
                type="button"
                onClick={calculate}
                className={`${baseButton} ${operatorButton} before:pointer-events-none before:absolute before:left-3 before:right-3 before:top-[2px] before:h-[2px] before:rounded-full before:bg-white/55`}
              >
                =
              </button>
            </div>

            {/* =================================================
                DELETE
            ================================================= */}

            <button
              type="button"
              onClick={deleteLast}
              className={`mt-3 flex h-9 w-full items-center justify-center rounded-xl text-xs transition ${
                isDark
                  ? "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                  : "text-slate-400 hover:bg-white hover:text-slate-600"
              }`}
            >
              <FontAwesomeIcon
                icon={faDeleteLeft}
                className="mr-2"
              />
              DELETE
            </button>
          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div
            className={`relative z-10 flex items-center justify-center gap-2 border-t px-5 py-2.5 text-[10px] ${
              isDark
                ? "border-white/5 text-slate-600"
                : "border-black/5 text-slate-400"
            }`}
          >
            <FontAwesomeIcon icon={faCalculator} />
            Virtual STEM Lab
          </div>
        </div>
      </div>
    </div>
  );
}

export default FloatingCalculator;