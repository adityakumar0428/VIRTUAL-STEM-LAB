import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalculator,
  faDeleteLeft,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import { useTheme } from "../context/ThemeContext";

function Calculator() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");

  const appendValue = (value: string) => {
    if (display === "Error") {
      setDisplay(value);
      setExpression(value);
      return;
    }

    if (display === "0" && ![".", "+", "-", "*", "/"].includes(value)) {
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

  const calculate = () => {
    try {
      const sanitized = expression
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/π/g, String(Math.PI));

      if (!sanitized || !/^[0-9+\-*/().%\s]+$/.test(sanitized)) {
        throw new Error("Invalid expression");
      }

      const result = Function(`"use strict"; return (${sanitized})`)();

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

  const applyFunction = (type: string) => {
    const value = Number(display);

    if (!Number.isFinite(value)) return;

    let result = 0;

    switch (type) {
      case "sqrt":
        result = Math.sqrt(value);
        break;

      case "square":
        result = value * value;
        break;

      case "sin":
        result = Math.sin((value * Math.PI) / 180);
        break;

      case "cos":
        result = Math.cos((value * Math.PI) / 180);
        break;

      case "tan":
        result = Math.tan((value * Math.PI) / 180);
        break;

      case "log":
        result = Math.log10(value);
        break;

      default:
        return;
    }

    if (!Number.isFinite(result)) {
      setDisplay("Error");
      setExpression("");
      return;
    }

    const formatted = Number(result.toFixed(10)).toString();

    setDisplay(formatted);
    setExpression(formatted);
  };

  const buttonBase =
    "flex h-14 items-center justify-center rounded-xl border text-base font-bold transition active:scale-95";

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? "bg-[#020b1c] text-white"
          : "bg-[#f4f8ff] text-slate-900"
      }`}
    >
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="min-w-0 flex-1">
          <TopNav />

          <div className="p-5 lg:p-8">
            {/* Header */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-500">
                  Quick Tool
                </p>

                <h1 className="mt-2 text-4xl font-black tracking-tight">
                  Scientific Calculator
                </h1>

                <p
                  className={`mt-2 max-w-2xl text-sm ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Perform calculations and common scientific functions while
                  working in the virtual laboratory.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className={`inline-flex items-center gap-2 self-start rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  isDark
                    ? "border-blue-900/60 bg-[#071936] text-slate-300 hover:border-cyan-500/50 hover:text-white"
                    : "border-blue-200 bg-white text-slate-700 hover:border-cyan-400"
                }`}
              >
                <FontAwesomeIcon icon={faArrowLeft} />
                Dashboard
              </button>
            </div>

            <div className="grid gap-7 xl:grid-cols-[minmax(0,600px)_1fr]">
              {/* Calculator */}
              <section
                className={`rounded-3xl border p-5 shadow-xl ${
                  isDark
                    ? "border-blue-900/60 bg-[#071936]"
                    : "border-blue-100 bg-white shadow-blue-100/40"
                }`}
              >
                {/* Display */}
                <div
                  className={`mb-5 rounded-2xl border p-5 text-right ${
                    isDark
                      ? "border-blue-900/60 bg-[#020b1c]"
                      : "border-blue-100 bg-slate-50"
                  }`}
                >
                  <p
                    className={`mb-2 min-h-5 truncate text-xs ${
                      isDark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {expression}
                  </p>

                  <p className="min-h-12 overflow-x-auto text-4xl font-black">
                    {display}
                  </p>
                </div>

                {/* Scientific buttons */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    ["sin", "sin"],
                    ["cos", "cos"],
                    ["tan", "tan"],
                    ["log", "log"],
                    ["√x", "sqrt"],
                    ["x²", "square"],
                    ["π", "pi"],
                    ["%", "%"],
                  ].map(([label, value]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        if (value === "pi") {
                          appendValue("π");
                        } else if (value === "%") {
                          appendValue("%");
                        } else {
                          applyFunction(value);
                        }
                      }}
                      className={`${buttonBase} ${
                        isDark
                          ? "border-blue-900/60 bg-blue-950/50 text-cyan-300 hover:border-cyan-500/50 hover:bg-blue-950"
                          : "border-blue-100 bg-blue-50 text-blue-600 hover:border-cyan-300 hover:bg-cyan-50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Main keypad */}
                <div className="mt-3 grid grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={clearCalculator}
                    className={`${buttonBase} col-span-2 ${
                      isDark
                        ? "border-red-900/50 bg-red-950/30 text-red-300 hover:bg-red-950/50"
                        : "border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
                    }`}
                  >
                    AC
                  </button>

                  <button
                    type="button"
                    onClick={deleteLast}
                    className={`${buttonBase} ${
                      isDark
                        ? "border-blue-900/60 bg-blue-950/50 text-slate-300 hover:bg-blue-950"
                        : "border-blue-100 bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <FontAwesomeIcon icon={faDeleteLeft} />
                  </button>

                  <button
                    type="button"
                    onClick={() => appendValue("/")}
                    className={`${buttonBase} ${
                      isDark
                        ? "border-cyan-900/60 bg-cyan-950/30 text-cyan-300"
                        : "border-cyan-200 bg-cyan-50 text-cyan-700"
                    }`}
                  >
                    ÷
                  </button>

                  {[
                    "7",
                    "8",
                    "9",
                    "*",
                    "4",
                    "5",
                    "6",
                    "-",
                    "1",
                    "2",
                    "3",
                    "+",
                    "0",
                    ".",
                    "(",
                    ")",
                  ].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        appendValue(value === "*" ? "×" : value)
                      }
                      className={`${buttonBase} ${
                        isDark
                          ? "border-blue-900/60 bg-[#06142d] text-white hover:border-cyan-500/40 hover:bg-blue-950"
                          : "border-blue-100 bg-white text-slate-800 hover:border-cyan-300 hover:bg-cyan-50"
                      }`}
                    >
                      {value === "*" ? "×" : value}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={calculate}
                    className={`${buttonBase} col-span-4 border-cyan-400 bg-gradient-to-r from-cyan-400 to-blue-500 text-[#02101f] hover:from-cyan-300 hover:to-blue-400`}
                  >
                    =
                  </button>
                </div>
              </section>

              {/* Information */}
              <section className="space-y-5">
                <div
                  className={`rounded-2xl border p-6 ${
                    isDark
                      ? "border-blue-900/60 bg-[#071936]"
                      : "border-blue-100 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                      <FontAwesomeIcon icon={faCalculator} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                        STEM Utility
                      </p>

                      <h2 className="text-xl font-bold">
                        Calculator Tools
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      ["Basic arithmetic", "Addition, subtraction, multiplication and division."],
                      ["Percentage", "Quick percentage calculations."],
                      ["Square root", "Calculate √x values."],
                      ["Trigonometry", "Sin, cos and tan using degrees."],
                      ["Logarithm", "Base-10 logarithm calculations."],
                      ["Constants", "Use π in your calculations."],
                    ].map(([title, description]) => (
                      <div
                        key={title}
                        className={`rounded-xl border p-4 ${
                          isDark
                            ? "border-blue-900/50 bg-[#06142d]"
                            : "border-blue-100 bg-slate-50"
                        }`}
                      >
                        <h3 className="text-sm font-bold">{title}</h3>

                        <p
                          className={`mt-1 text-xs leading-5 ${
                            isDark ? "text-slate-500" : "text-slate-500"
                          }`}
                        >
                          {description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-6 ${
                    isDark
                      ? "border-blue-900/60 bg-gradient-to-r from-blue-950/80 to-cyan-950/40"
                      : "border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50"
                  }`}
                >
                  <p className="text-sm font-semibold text-cyan-500">
                    Lab Tip
                  </p>

                  <h3 className="mt-2 text-lg font-bold">
                    Use the calculator alongside your experiments.
                  </h3>

                  <p
                    className={`mt-2 text-sm leading-6 ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Calculate measurements, compare values and verify
                    experimental results without leaving the virtual lab.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Calculator;