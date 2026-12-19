import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

import {
  faArrowRight,
  faAtom,
  faBookOpen,
  faBolt,
  faChartLine,
  faFlask,
  faLaptopCode,
  faLightbulb,
  faMicroscope,
  faMoon,
  faPeopleGroup,
  faPlay,
  faSeedling,
  faStar,
  faSun,
  faTrophy,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";

interface Feature {
  title: string;
  description: string;
  icon: IconDefinition;
}

const features: Feature[] = [
  {
    title: "Interactive Experiments",
    description:
      "Perform STEM experiments virtually and explore concepts through interactive simulations.",
    icon: faFlask,
  },
  {
    title: "Structured Courses",
    description:
      "Learn concepts through organized subjects, lessons and learning activities.",
    icon: faBookOpen,
  },
  {
    title: "Progress Tracking",
    description:
      "Monitor experiments, assignments and your overall learning journey.",
    icon: faChartLine,
  },
  {
    title: "Assignments",
    description:
      "Complete practical learning tasks and apply concepts beyond theory.",
    icon: faBookOpen,
  },
  {
    title: "Virtual Simulations",
    description:
      "Experiment safely in an interactive digital environment.",
    icon: faMicroscope,
  },
  {
    title: "Achievements",
    description:
      "Track milestones and celebrate your progress as you learn.",
    icon: faTrophy,
  },
];

const subjects = [
  {
    name: "Physics",
    description: "Motion, electricity, forces and more.",
    icon: faAtom,
    iconStyle:
      "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    name: "Chemistry",
    description: "Reactions, substances and experiments.",
    icon: faFlask,
    iconStyle:
      "bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
  },
  {
    name: "Biology",
    description: "Cells, plants, organisms and life.",
    icon: faSeedling,
    iconStyle:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    name: "Mathematics",
    description: "Patterns, logic and problem solving.",
    icon: faChartLine,
    iconStyle:
      "bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
  },
  {
    name: "Computer Science",
    description: "Logic, computing and digital concepts.",
    icon: faLaptopCode,
    iconStyle:
      "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose a Course",
    description:
      "Select a STEM subject and find a topic you want to explore.",
    icon: faBookOpen,
  },
  {
    number: "02",
    title: "Learn the Concept",
    description:
      "Build your understanding through structured learning content.",
    icon: faLightbulb,
  },
  {
    number: "03",
    title: "Perform the Experiment",
    description:
      "Apply what you learned through an interactive virtual experiment.",
    icon: faFlask,
  },
  {
    number: "04",
    title: "Track Your Progress",
    description:
      "Complete assignments and monitor your learning achievements.",
    icon: faChartLine,
  },
];

function Welcome() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("stem-theme") === "dark";
  });

  useEffect(() => {
    localStorage.setItem(
      "stem-theme",
      darkMode ? "dark" : "light",
    );
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((current) => !current);
  };

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-500 ${
        darkMode
          ? "bg-[#020b1c] text-white"
          : "bg-[#f7fbff] text-[#10233f]"
      }`}
    >
      {/* =========================================================
          NAVIGATION
      ========================================================== */}

      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-all duration-500 ${
          darkMode
            ? "border-blue-900/60 bg-[#06142d]/90"
            : "border-blue-100 bg-white/90"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          {/* Logo */}

          <Link
            to="/"
            className="group flex items-center gap-3"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center transition-all duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 ${
                darkMode
                  ? "drop-shadow-[0_0_10px_rgba(34,211,238,0.35)]"
                  : "drop-shadow-[0_0_10px_rgba(37,99,235,0.20)]"
              }`}
            >
              <img
                src="/images/logo/logo.png"
                alt="Virtual STEM Lab"
                className="h-12 w-12 object-contain"
              />
            </div>

            <div>
              <div
                className={`text-xl font-black tracking-tight ${
                  darkMode
                    ? "text-white"
                    : "text-[#10233f]"
                }`}
              >
                <span className="text-blue-600">
                  Virtual
                </span>{" "}
                <span className="text-cyan-500">
                  STEM
                </span>{" "}
                <span>Lab</span>
              </div>

              <p
                className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
                  darkMode
                    ? "text-slate-500"
                    : "text-slate-400"
                }`}
              >
                Interactive Learning
              </p>
            </div>
          </Link>

          {/* Navigation */}

          <nav className="hidden items-center gap-8 lg:flex">
            <a
              href="#home"
              className="font-semibold text-blue-600 transition-all duration-300 hover:text-blue-700"
            >
              Home
            </a>

            <a
              href="#features"
              className={`font-medium transition-colors duration-300 ${
                darkMode
                  ? "text-slate-400 hover:text-cyan-400"
                  : "text-slate-600 hover:text-blue-600"
              }`}
            >
              Explore
            </a>

            <a
              href="#subjects"
              className={`font-medium transition-colors duration-300 ${
                darkMode
                  ? "text-slate-400 hover:text-cyan-400"
                  : "text-slate-600 hover:text-blue-600"
              }`}
            >
              Learn
            </a>

            <a
              href="#how-it-works"
              className={`font-medium transition-colors duration-300 ${
                darkMode
                  ? "text-slate-400 hover:text-cyan-400"
                  : "text-slate-600 hover:text-blue-600"
              }`}
            >
              How It Works
            </a>

            <a
              href="#about"
              className={`font-medium transition-colors duration-300 ${
                darkMode
                  ? "text-slate-400 hover:text-cyan-400"
                  : "text-slate-600 hover:text-blue-600"
              }`}
            >
              About
            </a>
          </nav>

          {/* Header Actions */}

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                darkMode
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                darkMode
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-0.5 ${
                darkMode
                  ? "border-blue-800 bg-[#071a38] text-yellow-300 hover:border-cyan-400 hover:bg-[#0a2347]"
                  : "border-blue-200 bg-white text-blue-600 hover:border-blue-400 hover:bg-blue-50"
              }`}
            >
              <FontAwesomeIcon
                icon={darkMode ? faSun : faMoon}
                className="transition-transform duration-500"
              />
            </button>

            <Link
              to="/login"
              className={`hidden rounded-full border px-5 py-2.5 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 sm:block ${
                darkMode
                  ? "border-blue-700 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/10"
                  : "border-blue-200 text-blue-600 hover:border-blue-400 hover:bg-blue-50"
              }`}
            >
              Log In
            </Link>

            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl"
            >
              Get Started

              <FontAwesomeIcon
                icon={faArrowRight}
                className="text-xs transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* =========================================================
          HERO
      ========================================================== */}

      <section
        id="home"
        className={`scroll-mt-24 relative overflow-hidden border-b transition-colors duration-500 ${
          darkMode
            ? "border-blue-900/60 bg-gradient-to-br from-[#020b1c] via-[#06142d] to-[#07324d]"
            : "border-blue-100 bg-gradient-to-br from-white via-blue-50/60 to-cyan-50"
        }`}
      >
        {/* Decorative Background */}

        <div
          className={`absolute -left-40 top-20 h-96 w-96 rounded-full blur-3xl transition-all duration-700 ${
            darkMode
              ? "bg-blue-600/10"
              : "bg-blue-200/30"
          }`}
        />

        <div
          className={`absolute -right-40 top-10 h-[500px] w-[500px] rounded-full blur-3xl transition-all duration-700 ${
            darkMode
              ? "bg-cyan-500/10"
              : "bg-cyan-200/30"
          }`}
        />

        <div className="relative mx-auto grid min-h-[620px] max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-20">
          {/* Hero Text */}

          <div>
            <p className="font-semibold uppercase tracking-[0.25em] text-blue-600">
              Discover • Learn • Experiment
            </p>

            <h1
              className={`mt-5 text-5xl font-black leading-[1.05] tracking-tight transition-colors duration-500 sm:text-6xl ${
                darkMode
                  ? "text-white"
                  : "text-[#10233f]"
              }`}
            >
              Welcome to the

              <span className="block bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-500 bg-clip-text text-transparent">
                Virtual STEM Lab
              </span>
            </h1>

            <p className="mt-6 text-xl font-semibold text-cyan-600">
              Explore. Experiment. Learn.
            </p>

            <p
              className={`mt-4 max-w-xl text-base leading-7 transition-colors duration-500 ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-600"
              }`}
            >
              An interactive virtual learning platform designed to help
              students understand STEM concepts through simulations,
              experiments and structured learning experiences.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/signup"
                className="group inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-2xl"
              >
                Start Your STEM Journey

                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <a
                href="#features"
                className={`inline-flex items-center gap-3 rounded-xl border px-7 py-4 font-bold transition-all duration-300 hover:-translate-y-0.5 ${
                  darkMode
                    ? "border-blue-800 bg-[#071a38] text-cyan-300 hover:border-cyan-500/50 hover:bg-[#0a2347]"
                    : "border-blue-200 bg-white text-blue-700 hover:border-blue-400 hover:bg-blue-50"
                }`}
              >
                <FontAwesomeIcon icon={faPlay} />

                Explore Platform
              </a>
            </div>

            {/* Mini Highlights */}

            <div className="mt-10 grid max-w-xl grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                {
                  icon: faFlask,
                  text: "Interactive",
                },
                {
                  icon: faBookOpen,
                  text: "Courses",
                },
                {
                  icon: faChartLine,
                  text: "Progress",
                },
                {
                  icon: faTrophy,
                  text: "Achievements",
                },
              ].map((item) => (
                <div
                  key={item.text}
                  className={`flex items-center gap-2 text-xs font-semibold transition-colors duration-300 ${
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-600"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300 ${
                      darkMode
                        ? "bg-cyan-500/10 text-cyan-400"
                        : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    <FontAwesomeIcon icon={item.icon} />
                  </div>

                  {item.text}
                </div>
              ))}
            </div>
          </div>

          {/* Hero Visual */}

          <div className="relative">
            <div className="relative mx-auto max-w-2xl">
              <div className="relative overflow-hidden rounded-[2rem] border border-blue-500 bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 p-1 shadow-2xl shadow-blue-500/20 transition-all duration-500 hover:shadow-blue-500/30">
                <div className="relative overflow-hidden rounded-[1.8rem] bg-[#071a38] p-5">
                  {/* Top Bar */}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                    </div>

                    <span className="text-[10px] font-semibold text-slate-500">
                      VIRTUAL LAB • SIMULATION
                    </span>
                  </div>

                  {/* Simulation */}

                  <div className="mt-5 grid gap-5 md:grid-cols-[0.75fr_1.25fr]">
                    {/* Values */}

                    <div className="rounded-2xl bg-[#0d2850] p-5">
                      <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                          <FontAwesomeIcon icon={faBolt} />
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Featured Lab
                          </p>

                          <p className="text-sm font-bold text-white">
                            Ohm's Law
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 space-y-4">
                        <div>
                          <div className="mb-1 flex justify-between text-[10px] text-slate-400">
                            <span>Voltage</span>
                            <span>10 V</span>
                          </div>

                          <div className="h-1.5 rounded-full bg-blue-950">
                            <div className="h-full w-3/5 rounded-full bg-cyan-400" />
                          </div>
                        </div>

                        <div>
                          <div className="mb-1 flex justify-between text-[10px] text-slate-400">
                            <span>Resistance</span>
                            <span>5 Ω</span>
                          </div>

                          <div className="h-1.5 rounded-full bg-blue-950">
                            <div className="h-full w-2/5 rounded-full bg-blue-400" />
                          </div>
                        </div>

                        <div className="rounded-xl bg-[#06142d] p-4 text-center">
                          <p className="text-[10px] text-slate-500">
                            Current
                          </p>

                          <p className="mt-1 text-2xl font-black text-cyan-300">
                            2.00 A
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            V = I × R
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Circuit Visual */}

                    <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#071d3c] to-[#0b3157]">
                      <div className="absolute inset-0 opacity-30">
                        <div className="h-full w-full bg-[radial-gradient(circle_at_center,_#22d3ee_1px,_transparent_1px)] [background-size:22px_22px]" />
                      </div>

                      <div className="relative h-48 w-64">
                        <div className="absolute left-8 top-8 h-1 w-48 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />

                        <div className="absolute left-8 top-8 h-32 w-1 rounded-full bg-cyan-400" />

                        <div className="absolute bottom-8 left-8 h-1 w-48 rounded-full bg-blue-400" />

                        <div className="absolute bottom-8 right-8 h-32 w-1 rounded-full bg-blue-400" />

                        {/* Battery */}

                        <div className="absolute left-3 top-[58px] flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/30">
                          <FontAwesomeIcon
                            icon={faBolt}
                            className="text-white"
                          />
                        </div>

                        {/* Bulb */}

                        <div className="absolute right-2 top-[48px] flex h-16 w-16 items-center justify-center rounded-full bg-yellow-300/20">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-300 shadow-[0_0_30px_rgba(253,224,71,0.8)]">
                            <FontAwesomeIcon
                              icon={faLightbulb}
                              className="text-yellow-700"
                            />
                          </div>
                        </div>

                        {/* Resistor */}

                        <div className="absolute bottom-[23px] left-24 flex h-10 w-20 items-center justify-center rounded-lg bg-orange-400 shadow-lg shadow-orange-400/20">
                          <span className="text-xs font-black text-orange-950">
                            5 Ω
                          </span>
                        </div>

                        {/* Current Particles */}

                        <span className="absolute left-20 top-6 h-2 w-2 rounded-full bg-white shadow-[0_0_10px_white]" />

                        <span className="absolute left-40 top-6 h-2 w-2 rounded-full bg-white shadow-[0_0_10px_white]" />

                        <span className="absolute bottom-6 left-44 h-2 w-2 rounded-full bg-cyan-200 shadow-[0_0_10px_cyan]" />
                      </div>

                      <div className="absolute bottom-4 right-4 rounded-lg bg-white/10 px-3 py-2 text-[10px] font-semibold text-cyan-200 backdrop-blur">
                        Interactive Simulation
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Experiment Card */}

              <div className="absolute -left-5 top-12 hidden rounded-2xl border border-blue-100 bg-white p-4 shadow-xl transition-all duration-300 hover:-translate-y-1 sm:block">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <FontAwesomeIcon icon={faMicroscope} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Virtual
                    </p>

                    <p className="text-sm font-bold text-[#10233f]">
                      Experiments
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating Progress Card */}

              <div className="absolute -bottom-5 -right-4 hidden rounded-2xl border border-cyan-100 bg-white p-4 shadow-xl transition-all duration-300 hover:-translate-y-1 sm:block">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                    <FontAwesomeIcon icon={faChartLine} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Learning
                    </p>

                    <p className="text-sm font-bold text-[#10233f]">
                      Progress 75%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ABOUT + FEATURES
      ========================================================== */}

      <section
        id="about"
        className={`scroll-mt-24 px-5 py-20 transition-colors duration-500 lg:px-8 ${
          darkMode
            ? "bg-[#06142d]"
            : "bg-white"
        }`}
      >
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
          <div>
            <p className="font-semibold uppercase tracking-[0.2em] text-blue-600">
              About The Platform
            </p>

            <h2
              className={`mt-3 text-4xl font-black tracking-tight transition-colors duration-500 ${
                darkMode
                  ? "text-white"
                  : "text-[#10233f]"
              }`}
            >
              What is{" "}
              <span className="text-blue-600">
                Virtual STEM Lab?
              </span>
            </h2>

            <p
              className={`mt-5 max-w-xl leading-7 transition-colors duration-500 ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-600"
              }`}
            >
              Virtual STEM Lab is an interactive learning platform designed
              to make STEM education more accessible, engaging and practical
              through virtual experiments, structured courses and interactive
              simulations.
            </p>

            <Link
              to="/dashboard"
              className="group mt-6 inline-flex items-center gap-2 font-bold text-blue-600 transition-colors duration-300 hover:text-blue-700"
            >
              Explore the platform

              <FontAwesomeIcon
                icon={faArrowRight}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div
            id="features"
            className="scroll-mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 ${
                  darkMode
                    ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40 hover:bg-[#0a2347] hover:shadow-xl hover:shadow-blue-950/30"
                    : "border-blue-100 bg-[#f8fbff] hover:border-blue-300 hover:bg-white hover:shadow-xl hover:shadow-blue-100"
                }`}
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105 ${
                    darkMode
                      ? "bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-[#02101f]"
                      : "bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
                  }`}
                >
                  <FontAwesomeIcon icon={feature.icon} />
                </div>

                <h3
                  className={`mt-4 font-bold transition-colors duration-300 ${
                    darkMode
                      ? "text-white"
                      : "text-[#10233f]"
                  }`}
                >
                  {feature.title}
                </h3>

                <p
                  className={`mt-2 text-sm leading-6 ${
                    darkMode
                      ? "text-slate-500"
                      : "text-slate-500"
                  }`}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SUBJECTS
      ========================================================== */}

      <section
        id="subjects"
        className={`scroll-mt-24 border-y px-5 py-20 transition-colors duration-500 lg:px-8 ${
          darkMode
            ? "border-blue-900/60 bg-[#020b1c]"
            : "border-blue-100 bg-[#f5faff]"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-semibold uppercase tracking-[0.2em] text-blue-600">
                Explore Subjects
              </p>

              <h2
                className={`mt-2 text-4xl font-black tracking-tight transition-colors duration-500 ${
                  darkMode
                    ? "text-white"
                    : "text-[#10233f]"
                }`}
              >
                Learn across STEM
              </h2>

              <p
                className={`mt-2 max-w-2xl transition-colors duration-500 ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-600"
                }`}
              >
                Explore different STEM subjects and connect concepts with
                interactive learning experiences.
              </p>
            </div>

            <Link
              to="/courses"
              className="group inline-flex items-center gap-2 font-bold text-blue-600 transition-colors duration-300 hover:text-blue-700"
            >
              View Courses

              <FontAwesomeIcon
                icon={faArrowRight}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {subjects.map((subject) => (
              <Link
                key={subject.name}
                to="/courses"
                className={`group rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 ${
                  darkMode
                    ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40 hover:bg-[#0a2347] hover:shadow-blue-950/30"
                    : "border-blue-100 bg-white hover:shadow-xl"
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${subject.iconStyle}`}
                >
                  <FontAwesomeIcon
                    icon={subject.icon}
                    className="text-xl"
                  />
                </div>

                <h3
                  className={`mt-5 font-bold transition-colors duration-300 ${
                    darkMode
                      ? "text-white"
                      : "text-[#10233f]"
                  }`}
                >
                  {subject.name}
                </h3>

                <p
                  className={`mt-2 text-xs leading-5 ${
                    darkMode
                      ? "text-slate-500"
                      : "text-slate-500"
                  }`}
                >
                  {subject.description}
                </p>

                <div
                  className={`mt-4 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-1 ${
                    darkMode
                      ? "bg-blue-950 text-slate-500 group-hover:bg-cyan-500 group-hover:text-[#02101f]"
                      : "bg-slate-100 text-slate-500 group-hover:bg-blue-600 group-hover:text-white"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="text-xs"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          HOW IT WORKS
      ========================================================== */}

      <section
        id="how-it-works"
        className={`scroll-mt-24 px-5 py-20 transition-colors duration-500 lg:px-8 ${
          darkMode
            ? "bg-[#06142d]"
            : "bg-white"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-semibold uppercase tracking-[0.2em] text-blue-600">
              Simple Learning Flow
            </p>

            <h2
              className={`mt-2 text-4xl font-black tracking-tight transition-colors duration-500 ${
                darkMode
                  ? "text-white"
                  : "text-[#10233f]"
              }`}
            >
              How It Works
            </h2>

            <p
              className={`mx-auto mt-3 max-w-2xl transition-colors duration-500 ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-600"
              }`}
            >
              Follow four simple steps to start your STEM learning journey.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className={`relative rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
                  darkMode
                    ? "border-blue-900/60 bg-[#071a38] hover:border-cyan-500/40"
                    : "border-blue-100 bg-[#f8fbff] hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-3xl font-black ${
                      darkMode
                        ? "text-blue-900"
                        : "text-blue-100"
                    }`}
                  >
                    {step.number}
                  </span>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      darkMode
                        ? "bg-cyan-500/10 text-cyan-400"
                        : "bg-blue-100 text-blue-600"
                    }`}
                  >
                    <FontAwesomeIcon icon={step.icon} />
                  </div>
                </div>

                <h3
                  className={`mt-6 text-lg font-bold ${
                    darkMode
                      ? "text-white"
                      : "text-[#10233f]"
                  }`}
                >
                  {step.title}
                </h3>

                <p
                  className={`mt-2 text-sm leading-6 ${
                    darkMode
                      ? "text-slate-500"
                      : "text-slate-500"
                  }`}
                >
                  {step.description}
                </p>

                {index < steps.length - 1 && (
                  <div
                    className={`absolute -right-4 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm lg:flex ${
                      darkMode
                        ? "border-blue-800 bg-[#071a38] text-cyan-400"
                        : "border-blue-100 bg-white text-blue-500"
                    }`}
                  >
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="text-xs"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          FEATURED EXPERIMENT
      ========================================================== */}

      <section className="bg-[#06142d] px-5 py-20 text-white lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <span className="inline-flex rounded-full bg-orange-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-300">
              Featured Experiment
            </span>

            <h2 className="mt-4 text-4xl font-black">
              Ohm's Law
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-slate-400">
              Explore the relationship between voltage, current and resistance
              using an interactive circuit simulation.
            </p>

            <Link
              to="/experiments/ohms-law"
              className="group mt-7 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-bold text-[#02101f] transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20"
            >
              Try Experiment

              <FontAwesomeIcon
                icon={faArrowRight}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="rounded-3xl border border-blue-800/60 bg-[#071a38] p-5 transition-all duration-300 hover:border-cyan-500/30">
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Circuit */}

              <div className="flex min-h-60 items-center justify-center rounded-2xl bg-gradient-to-br from-[#08254a] to-[#0a3159]">
                <div className="relative h-40 w-56">
                  <div className="absolute left-5 top-5 h-1 w-44 bg-cyan-400" />

                  <div className="absolute left-5 top-5 h-28 w-1 bg-cyan-400" />

                  <div className="absolute bottom-7 left-5 h-1 w-44 bg-blue-400" />

                  <div className="absolute bottom-7 right-7 h-28 w-1 bg-blue-400" />

                  <div className="absolute left-0 top-10 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
                    <FontAwesomeIcon icon={faBolt} />
                  </div>

                  <div className="absolute right-0 top-8 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-300/20">
                    <FontAwesomeIcon
                      icon={faLightbulb}
                      className="text-3xl text-yellow-300"
                    />
                  </div>

                  <div className="absolute bottom-1 left-20 rounded-lg bg-orange-400 px-5 py-2 text-xs font-black text-orange-950">
                    5 Ω
                  </div>
                </div>
              </div>

              {/* Values */}

              <div className="flex flex-col justify-center rounded-2xl bg-[#06142d] p-5">
                <p className="text-xs uppercase tracking-wider text-slate-500">
                  Simulation Values
                </p>

                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Voltage</span>
                      <span>10 V</span>
                    </div>

                    <div className="mt-2 h-2 rounded-full bg-blue-950">
                      <div className="h-full w-3/5 rounded-full bg-cyan-400" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Resistance</span>
                      <span>5 Ω</span>
                    </div>

                    <div className="mt-2 h-2 rounded-full bg-blue-950">
                      <div className="h-full w-2/5 rounded-full bg-blue-400" />
                    </div>
                  </div>

                  <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-center">
                    <p className="text-xs text-slate-500">
                      Current
                    </p>

                    <p className="mt-1 text-3xl font-black text-cyan-400">
                      2.00 A
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      V = I × R
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          FINAL CTA
      ========================================================== */}

      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 px-5 py-20 text-white lg:px-8">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />

        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-purple-400/20 blur-3xl" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
            <FontAwesomeIcon
              icon={faWandMagicSparkles}
              className="text-2xl text-cyan-200"
            />
          </div>

          <p className="mt-6 font-semibold uppercase tracking-[0.2em] text-cyan-200">
            Ready to explore?
          </p>

          <h2 className="mt-3 text-4xl font-black sm:text-5xl">
            Start Your STEM Journey Today
          </h2>

          <p className="mt-4 max-w-2xl text-blue-100">
            Discover interactive experiments, structured courses and a
            learning environment designed to turn curiosity into practical
            STEM skills.
          </p>

          <Link
            to="/dashboard"
            className="group mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-blue-700 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-blue-50 hover:shadow-2xl"
          >
            Enter Virtual Lab

            <FontAwesomeIcon
              icon={faArrowRight}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>

          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-blue-100">
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faStar} />
              Interactive Learning
            </span>

            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faPeopleGroup} />
              Student Friendly
            </span>

            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faTrophy} />
              Progress Driven
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          FOOTER
      ========================================================== */}

      <footer className="bg-[#041126] px-5 py-8 text-white lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm sm:flex-row sm:items-center">
          <div>
            <p className="font-bold">
              Virtual STEM Lab
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Interactive STEM learning platform.
            </p>
          </div>

          <p className="text-xs text-slate-600">
            © 2026 Virtual STEM Lab. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Welcome;