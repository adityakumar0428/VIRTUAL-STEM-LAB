import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBookOpen,
  faCalculator,
  faChartLine,
  faCheck,
  faCircleInfo,
  faFlask,
  faLightbulb,
  faPlay,
  faPrint,
  faRotateLeft,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import OhmLawScene from "../components/OhmLawScene";
import { useTheme } from "../context/ThemeContext";

interface Observation {
  id: number;
  voltage: number;
  resistance: number;
  current: number;
}

interface StudentDetails {
  studentName: string;
  rollNo: string;
  enrollmentNo: string;
  date: string;
  course: string;
  semester: string;
  subject: string;
  faculty: string;
}

const initialStudentDetails: StudentDetails = {
  studentName: "",
  rollNo: "",
  enrollmentNo: "",
  date: new Date().toISOString().slice(0, 10),
  course: "BCA",
  semester: "III",
  subject: "Physics Lab",
  faculty: "",
};

const defaultObservations: Observation[] = [
  {
    id: 1,
    voltage: 1,
    resistance: 10,
    current: 0.1,
  },
  {
    id: 2,
    voltage: 2,
    resistance: 10,
    current: 0.2,
  },
  {
    id: 3,
    voltage: 3,
    resistance: 10,
    current: 0.3,
  },
  {
    id: 4,
    voltage: 4,
    resistance: 10,
    current: 0.4,
  },
];

const manualSections = [
  "Aim",
  "Learning Objectives",
  "Apparatus",
  "Theory",
  "Formula / Equations",
  "Circuit Diagram",
  "Procedure",
  "Observation Table",
  "Calculations",
  "Graph",
  "Result",
  "Precautions",
  "Sources of Error",
  "Viva-Voce Questions",
  "Conclusion",
];

const fallbackCircuitSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="650" viewBox="0 0 1200 650">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#06142d"/>
      <stop offset="55%" stop-color="#09264b"/>
      <stop offset="100%" stop-color="#03101f"/>
    </linearGradient>

    <linearGradient id="metal" x1="0" x2="1">
      <stop offset="0%" stop-color="#e5e7eb"/>
      <stop offset="50%" stop-color="#9ca3af"/>
      <stop offset="100%" stop-color="#374151"/>
    </linearGradient>

    <filter id="shadow">
      <feDropShadow dx="0" dy="12" stdDeviation="14" flood-opacity=".35"/>
    </filter>
  </defs>

  <rect width="1200" height="650" rx="30" fill="url(#bg)"/>

  <text x="60" y="75"
        font-family="Arial, sans-serif"
        font-size="34"
        font-weight="700"
        fill="#ffffff">
    Ohm's Law — Experimental Circuit
  </text>

  <text x="60" y="112"
        font-family="Arial, sans-serif"
        font-size="18"
        fill="#8edfff">
    DC Supply → Ammeter → Resistor → Return
  </text>

  <!-- DC supply -->
  <g filter="url(#shadow)">
    <rect x="75" y="210" width="240" height="170" rx="20"
          fill="url(#metal)" stroke="#e5e7eb" stroke-width="4"/>

    <rect x="105" y="245" width="180" height="70" rx="10"
          fill="#111827"/>

    <text x="195" y="288"
          text-anchor="middle"
          font-family="Arial"
          font-size="34"
          font-weight="700"
          fill="#ef4444">
      3.0 V
    </text>

    <text x="195" y="350"
          text-anchor="middle"
          font-family="Arial"
          font-size="20"
          fill="#111827">
      DC SUPPLY
    </text>
  </g>

  <!-- Ammeter -->
  <g filter="url(#shadow)">
    <rect x="410" y="215" width="190" height="150" rx="18"
          fill="#111827"
          stroke="#334155"
          stroke-width="5"/>

    <circle cx="505" cy="290" r="55"
            fill="#020617"
            stroke="#64748b"
            stroke-width="5"/>

    <text x="505" y="280"
          text-anchor="middle"
          font-family="Arial"
          font-size="27"
          font-weight="700"
          fill="#22d3ee">
      0.30 A
    </text>

    <text x="505" y="322"
          text-anchor="middle"
          font-family="Arial"
          font-size="20"
          fill="#e2e8f0">
      AMMETER
    </text>
  </g>

  <!-- Resistor -->
  <g filter="url(#shadow)">
    <rect x="735" y="245" width="220" height="90" rx="12"
          fill="#f8fafc"
          stroke="#64748b"
          stroke-width="5"/>

    <path d="M765 290
             L785 270
             L805 310
             L825 270
             L845 310
             L865 270
             L885 310
             L905 270
             L925 290"
          fill="none"
          stroke="#f59e0b"
          stroke-width="15"
          stroke-linejoin="round"/>

    <text x="845" y="385"
          text-anchor="middle"
          font-family="Arial"
          font-size="24"
          font-weight="700"
          fill="#ffffff">
      R = 10 Ω
    </text>
  </g>

  <!-- Wires -->
  <path d="M315 290 L410 290"
        stroke="#ef4444"
        stroke-width="10"
        stroke-linecap="round"/>

  <path d="M600 290 L735 290"
        stroke="#ef4444"
        stroke-width="10"
        stroke-linecap="round"/>

  <path d="M955 290 L1080 290 L1080 470 L195 470 L195 380"
        fill="none"
        stroke="#22c55e"
        stroke-width="10"
        stroke-linecap="round"
        stroke-linejoin="round"/>

  <!-- Voltmeter branch -->
  <g filter="url(#shadow)">
    <rect x="650" y="445" width="180" height="110" rx="18"
          fill="#111827"
          stroke="#334155"
          stroke-width="5"/>

    <circle cx="740" cy="500" r="35"
            fill="#020617"
            stroke="#64748b"
            stroke-width="4"/>

    <text x="740" y="509"
          text-anchor="middle"
          font-family="Arial"
          font-size="25"
          font-weight="700"
          fill="#60a5fa">
      V
    </text>

    <text x="740" y="585"
          text-anchor="middle"
          font-family="Arial"
          font-size="19"
          fill="#ffffff">
      VOLTMETER
    </text>
  </g>

  <path d="M735 335 L735 445"
        stroke="#60a5fa"
        stroke-width="6"/>

  <path d="M955 335 L955 445 L830 445"
        stroke="#60a5fa"
        stroke-width="6"
        fill="none"/>

  <!-- Switch -->
  <g>
    <circle cx="350" cy="470" r="12" fill="#22d3ee"/>
    <circle cx="425" cy="470" r="12" fill="#22d3ee"/>
    <path d="M350 470 L415 440"
          stroke="#e2e8f0"
          stroke-width="8"
          stroke-linecap="round"/>

    <text x="388" y="425"
          text-anchor="middle"
          font-family="Arial"
          font-size="20"
          font-weight="700"
          fill="#ffffff">
      SWITCH
    </text>
  </g>
</svg>
`;

const fallbackCircuitImage =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(fallbackCircuitSvg);

function OhmsLawManual() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [voltage, setVoltage] = useState(3);
  const [resistance, setResistance] = useState(10);
  const [isRunning, setIsRunning] = useState(false);
  const [switchOn, setSwitchOn] = useState(false);

  const [observations, setObservations] =
    useState<Observation[]>(defaultObservations);

  const [student, setStudent] =
    useState<StudentDetails>(initialStudentDetails);

  const [printSnapshot, setPrintSnapshot] =
    useState<string>(fallbackCircuitImage);

  const current = resistance > 0 ? voltage / resistance : 0;

  const averageResistance = useMemo(() => {
    if (observations.length === 0) {
      return resistance;
    }

    const total = observations.reduce(
      (sum, item) => sum + item.resistance,
      0
    );

    return total / observations.length;
  }, [observations, resistance]);

  const updateStudent = (
    field: keyof StudentDetails,
    value: string
  ) => {
    setStudent((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const runExperiment = () => {
    setSwitchOn(true);
    setIsRunning(true);

    const newObservations: Observation[] = [
      1,
      2,
      3,
      4,
      5,
    ].map((v, index) => ({
      id: index + 1,
      voltage: v,
      resistance,
      current: v / resistance,
    }));

    setObservations(newObservations);
  };

  const resetExperiment = () => {
    setVoltage(3);
    setResistance(10);
    setIsRunning(false);
    setSwitchOn(false);
    setObservations(defaultObservations);
  };

  const addObservation = () => {
    const nextId =
      observations.length > 0
        ? Math.max(...observations.map((item) => item.id)) + 1
        : 1;

    setObservations((previous) => [
      ...previous,
      {
        id: nextId,
        voltage,
        resistance,
        current,
      },
    ]);
  };

  const removeObservation = (id: number) => {
    setObservations((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const calculateSnapshot = () => {
    const canvas =
      document.querySelector<HTMLCanvasElement>(
        "#interactive-experiment canvas"
      );

    if (!canvas) {
      return fallbackCircuitImage;
    }

    try {
      const dataUrl = canvas.toDataURL("image/png");

      if (
        dataUrl.startsWith("data:image") &&
        dataUrl.length > 5000
      ) {
        return dataUrl;
      }
    } catch {
      // Browser/WebGL may block canvas export.
    }

    return fallbackCircuitImage;
  };

  const handlePrint = () => {
    const snapshot = calculateSnapshot();

    setPrintSnapshot(snapshot);

    window.setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleDownloadPrint = () => {
    handlePrint();
  };

  useEffect(() => {
    const handleBeforePrint = () => {
      setPrintSnapshot(calculateSnapshot());
    };

    window.addEventListener(
      "beforeprint",
      handleBeforePrint
    );

    return () => {
      window.removeEventListener(
        "beforeprint",
        handleBeforePrint
      );
    };
  }, []);

  const pageBackground = isDark
    ? "bg-[#020617] text-white"
    : "bg-[#f4f8ff] text-slate-900";

  const panelBackground = isDark
    ? "bg-[#06142d]"
    : "bg-white";

  const cardBackground = isDark
    ? "bg-[#071936]"
    : "bg-white";

  const borderColor = isDark
    ? "border-blue-900/60"
    : "border-blue-100";

  const mutedText = isDark
    ? "text-slate-400"
    : "text-slate-600";

  const headingText = isDark
    ? "text-white"
    : "text-slate-900";

  const inputClass = isDark
    ? "border-blue-900/70 bg-[#06142d] text-white placeholder:text-slate-600 focus:border-cyan-400"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-cyan-500";

  return (
    <>
      {/* =========================================================
          SCREEN APPLICATION
      ========================================================== */}

      <div
        className={`no-print h-screen overflow-hidden transition-colors duration-300 ${pageBackground}`}
      >
        <div className="flex h-screen overflow-hidden">
          {/* SIDEBAR
              Sidebar remains outside the scroll containers.
              Therefore it stays fixed while manual content scrolls.
          */}
          <Sidebar />

          <main className="min-w-0 flex-1 overflow-hidden">
            <TopNav />

            <div className="h-[calc(100vh-76px)] overflow-hidden">
              <div className="grid h-full grid-cols-1 xl:grid-cols-[minmax(0,1fr)_560px] 2xl:grid-cols-[minmax(0,1fr)_620px]">
                {/* =================================================
                    LEFT MANUAL
                ================================================== */}

                <section
                  className={`manual-scroll min-h-0 overflow-y-auto overscroll-contain ${panelBackground}`}
                >
                  <div className="mx-auto max-w-5xl px-5 py-6 lg:px-8 lg:py-8">
                    {/* TOP BAR */}
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/lab-manuals")
                        }
                        className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-cyan-400 transition hover:text-cyan-300"
                      >
                        <FontAwesomeIcon
                          icon={faArrowLeft}
                        />
                        Back to Lab Manuals
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDownloadPrint}
                          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-sm font-bold text-cyan-400 transition hover:bg-cyan-500 hover:text-[#02101f]"
                        >
                          <FontAwesomeIcon
                            icon={faPrint}
                          />
                          Download / Print
                        </button>

                        <button
                          type="button"
                          onClick={resetExperiment}
                          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${borderColor} ${mutedText} hover:border-cyan-400 hover:text-cyan-400`}
                        >
                          <FontAwesomeIcon
                            icon={faRotateLeft}
                          />
                          Reset
                        </button>
                      </div>
                    </div>

                    {/* =================================================
                        MANUAL COVER
                    ================================================== */}

                    <div
                      className={`overflow-hidden rounded-[28px] border ${borderColor} ${
                        isDark
                          ? "bg-gradient-to-br from-[#071a38] via-[#06142d] to-[#031020]"
                          : "bg-gradient-to-br from-white via-blue-50/70 to-cyan-50"
                      } shadow-2xl shadow-blue-950/10`}
                    >
                      <div className="p-7 sm:p-9 lg:p-11">
                        <div className="flex flex-col justify-between gap-6 sm:flex-row">
                          <div>
                            <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400">
                              Experiment No. 01
                            </p>

                            <h1
                              className={`mt-3 text-4xl font-black tracking-tight sm:text-5xl ${headingText}`}
                            >
                              OHM'S LAW
                            </h1>

                            <p
                              className={`mt-3 text-sm ${mutedText}`}
                            >
                              Physics Laboratory • Virtual STEM Lab
                            </p>
                          </div>

                          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 px-5 py-4 text-sm">
                            <p className="font-bold text-cyan-400">
                              Physics Lab
                            </p>
                            <p className={`mt-1 ${mutedText}`}>
                              BCA • Semester III
                            </p>
                          </div>
                        </div>

                        {/* =================================================
                            EDITABLE STUDENT INDEX
                        ================================================== */}

                        <div
                          className={`mt-8 rounded-2xl border p-5 sm:p-6 ${borderColor} ${
                            isDark
                              ? "bg-[#020b1c]/70"
                              : "bg-white/80"
                          }`}
                        >
                          <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                              <FontAwesomeIcon
                                icon={faBookOpen}
                              />
                            </div>

                            <div>
                              <h2
                                className={`font-black ${headingText}`}
                              >
                                Student Information
                              </h2>

                              <p className="text-xs text-slate-500">
                                Fill these details before printing.
                              </p>
                            </div>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <EditableField
                              label="Student Name"
                              value={student.studentName}
                              placeholder="Enter your name"
                              onChange={(value) =>
                                updateStudent(
                                  "studentName",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Roll No."
                              value={student.rollNo}
                              placeholder="Enter roll number"
                              onChange={(value) =>
                                updateStudent(
                                  "rollNo",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Enrollment No."
                              value={student.enrollmentNo}
                              placeholder="Enter enrollment number"
                              onChange={(value) =>
                                updateStudent(
                                  "enrollmentNo",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Date"
                              type="date"
                              value={student.date}
                              onChange={(value) =>
                                updateStudent(
                                  "date",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Course"
                              value={student.course}
                              placeholder="BCA"
                              onChange={(value) =>
                                updateStudent(
                                  "course",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Semester"
                              value={student.semester}
                              placeholder="III"
                              onChange={(value) =>
                                updateStudent(
                                  "semester",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Subject"
                              value={student.subject}
                              placeholder="Physics Lab"
                              onChange={(value) =>
                                updateStudent(
                                  "subject",
                                  value
                                )
                              }
                              className={inputClass}
                            />

                            <EditableField
                              label="Faculty"
                              value={student.faculty}
                              placeholder="Enter faculty name"
                              onChange={(value) =>
                                updateStudent(
                                  "faculty",
                                  value
                                )
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        {/* =================================================
                            INDEX
                        ================================================== */}

                        <div
                          className={`mt-7 rounded-2xl border p-5 ${borderColor}`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
                                Manual Index
                              </p>

                              <h2
                                className={`mt-1 text-xl font-black ${headingText}`}
                              >
                                Experiment Contents
                              </h2>
                            </div>

                            <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400">
                              {manualSections.length} Sections
                            </span>
                          </div>

                          <div className="mt-5 grid gap-2 sm:grid-cols-2">
                            {manualSections.map(
                              (section, index) => (
                                <div
                                  key={section}
                                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${borderColor} ${
                                    isDark
                                      ? "bg-[#071a38]"
                                      : "bg-blue-50/50"
                                  }`}
                                >
                                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-400/40 text-xs font-bold text-cyan-400">
                                    {index + 1}
                                  </span>

                                  <span
                                    className={`text-sm font-medium ${mutedText}`}
                                  >
                                    {section}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* =================================================
                        MANUAL SECTIONS
                    ================================================== */}

                    <div className="mt-6 space-y-5">
                      <ManualSection
                        number="1"
                        title="Aim"
                        icon={faLightbulb}
                        isDark={isDark}
                      >
                        <p>
                          To study the relationship between
                          potential difference (V) and current
                          (I) through a resistor and verify
                          Ohm&apos;s Law.
                        </p>
                      </ManualSection>

                      <ManualSection
                        number="2"
                        title="Learning Objectives"
                        icon={faBookOpen}
                        isDark={isDark}
                      >
                        <ul className="list-disc space-y-2 pl-5">
                          <li>
                            Understand the concept of Ohm&apos;s
                            Law.
                          </li>
                          <li>
                            Learn to set up a simple electric
                            circuit.
                          </li>
                          <li>
                            Measure voltage and current and
                            analyze the results.
                          </li>
                          <li>
                            Understand the relationship
                            between resistance, voltage and
                            current.
                          </li>
                        </ul>
                      </ManualSection>

                      <ManualSection
                        number="3"
                        title="Apparatus / Materials Required"
                        icon={faFlask}
                        isDark={isDark}
                      >
                        <div className="grid gap-2 sm:grid-cols-2">
                          {[
                            "DC Power Supply (0–10 V)",
                            "Ammeter (0–1 A)",
                            "Voltmeter (0–10 V)",
                            "Resistor (10 Ω)",
                            "Connecting Wires",
                            "Switch",
                          ].map((item) => (
                            <div
                              key={item}
                              className="flex items-center gap-2"
                            >
                              <span className="text-cyan-400">
                                •
                              </span>
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="4"
                        title="Theory / Principle"
                        icon={faCircleInfo}
                        isDark={isDark}
                      >
                        <p>
                          Ohm&apos;s Law states that at constant
                          temperature, the current (I) flowing
                          through a conductor is directly
                          proportional to the potential
                          difference (V) across it.
                        </p>

                        <div
                          className={`my-5 rounded-xl border p-5 text-center ${borderColor} ${
                            isDark
                              ? "bg-[#020b1c]"
                              : "bg-blue-50"
                          }`}
                        >
                          <p className="text-2xl font-black text-cyan-400">
                            V ∝ I
                          </p>

                          <p className="my-2 text-slate-500">
                            Therefore
                          </p>

                          <p
                            className={`text-3xl font-black ${headingText}`}
                          >
                            V = I × R
                          </p>
                        </div>

                        <p className="font-semibold">
                          Where:
                        </p>

                        <ul className="mt-2 space-y-1">
                          <li>
                            V = Potential difference (Volt)
                          </li>
                          <li>I = Current (Ampere)</li>
                          <li>R = Resistance (Ohm)</li>
                        </ul>
                      </ManualSection>

                      <ManualSection
                        number="5"
                        title="Formula / Equations"
                        icon={faCalculator}
                        isDark={isDark}
                      >
                        <div className="grid gap-4 sm:grid-cols-3">
                          {[
                            ["V = I × R", "Voltage"],
                            ["I = V / R", "Current"],
                            ["R = V / I", "Resistance"],
                          ].map(([formula, label]) => (
                            <div
                              key={formula}
                              className={`rounded-xl border p-5 text-center ${borderColor} ${
                                isDark
                                  ? "bg-[#020b1c]"
                                  : "bg-blue-50"
                              }`}
                            >
                              <p className="text-xl font-black text-cyan-400">
                                {formula}
                              </p>

                              <p className="mt-2 text-xs uppercase tracking-wider text-slate-500">
                                {label}
                              </p>
                            </div>
                          ))}
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="6"
                        title="Experimental Setup / Circuit Diagram"
                        icon={faFlask}
                        isDark={isDark}
                      >
                        <div
                          className={`overflow-hidden rounded-2xl border p-3 ${borderColor} ${
                            isDark
                              ? "bg-[#020b1c]"
                              : "bg-slate-50"
                          }`}
                        >
                          <img
                            src={printSnapshot}
                            alt="Ohm's Law experimental circuit"
                            className="w-full rounded-xl object-contain"
                          />
                        </div>

                        <p className="mt-3 text-center text-xs text-slate-500">
                          Fig. 1 — Experimental setup for
                          verification of Ohm&apos;s Law
                        </p>
                      </ManualSection>

                      <ManualSection
                        number="7"
                        title="Procedure"
                        icon={faPlay}
                        isDark={isDark}
                      >
                        <ol className="list-decimal space-y-3 pl-5">
                          <li>
                            Connect the DC power supply,
                            ammeter, resistor and switch in
                            series.
                          </li>

                          <li>
                            Connect the voltmeter in parallel
                            across the resistor.
                          </li>

                          <li>
                            Keep the resistance constant and
                            switch on the circuit.
                          </li>

                          <li>
                            Apply a suitable voltage using the
                            DC supply.
                          </li>

                          <li>
                            Note the corresponding current
                            through the ammeter.
                          </li>

                          <li>
                            Repeat the observation for
                            different voltage values.
                          </li>

                          <li>
                            Calculate resistance using R = V/I
                            for each reading.
                          </li>

                          <li>
                            Plot a graph between voltage and
                            current and verify the linear
                            relationship.
                          </li>
                        </ol>
                      </ManualSection>

                      <ManualSection
                        number="8"
                        title="Observation Table"
                        icon={faChartLine}
                        isDark={isDark}
                      >
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[620px] border-collapse text-sm">
                            <thead>
                              <tr
                                className={
                                  isDark
                                    ? "bg-[#020b1c]"
                                    : "bg-blue-50"
                                }
                              >
                                <th className="border border-slate-700/40 px-4 py-3 text-left">
                                  S.No.
                                </th>

                                <th className="border border-slate-700/40 px-4 py-3 text-left">
                                  Voltage (V)
                                </th>

                                <th className="border border-slate-700/40 px-4 py-3 text-left">
                                  Current (A)
                                </th>

                                <th className="border border-slate-700/40 px-4 py-3 text-left">
                                  Resistance (Ω)
                                </th>

                                <th className="border border-slate-700/40 px-4 py-3 text-center">
                                  Action
                                </th>
                              </tr>
                            </thead>

                            <tbody>
                              {observations.map(
                                (observation) => (
                                  <tr key={observation.id}>
                                    <td className="border border-slate-700/30 px-4 py-3">
                                      {observation.id}
                                    </td>

                                    <td className="border border-slate-700/30 px-4 py-3">
                                      {observation.voltage.toFixed(
                                        1
                                      )}
                                    </td>

                                    <td className="border border-slate-700/30 px-4 py-3">
                                      {observation.current.toFixed(
                                        2
                                      )}
                                    </td>

                                    <td className="border border-slate-700/30 px-4 py-3">
                                      {observation.resistance.toFixed(
                                        2
                                      )}
                                    </td>

                                    <td className="border border-slate-700/30 px-4 py-3 text-center">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          removeObservation(
                                            observation.id
                                          )
                                        }
                                        className="text-xs font-bold text-red-400 hover:text-red-300"
                                      >
                                        Remove
                                      </button>
                                    </td>
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={addObservation}
                            className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-bold text-cyan-400 transition hover:bg-cyan-500 hover:text-[#02101f]"
                          >
                            + Add Current Reading
                          </button>

                          <button
                            type="button"
                            onClick={runExperiment}
                            className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-sm font-bold text-[#02101f]"
                          >
                            Generate Observations
                          </button>
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="9"
                        title="Calculations"
                        icon={faCalculator}
                        isDark={isDark}
                      >
                        <div
                          className={`rounded-xl border p-5 ${borderColor} ${
                            isDark
                              ? "bg-[#020b1c]"
                              : "bg-blue-50"
                          }`}
                        >
                          {observations.length > 0 ? (
                            <>
                              <p className="font-semibold">
                                For the first observation:
                              </p>

                              <p className="mt-3 text-lg font-bold">
                                R = V / I
                              </p>

                              <p className="mt-2">
                                R ={" "}
                                {observations[0].voltage.toFixed(
                                  1
                                )}{" "}
                                /{" "}
                                {observations[0].current.toFixed(
                                  2
                                )}
                              </p>

                              <p className="mt-2 text-xl font-black text-cyan-400">
                                R ≈{" "}
                                {observations[0].resistance.toFixed(
                                  2
                                )} Ω
                              </p>

                              <p className="mt-4 text-sm text-slate-500">
                                Average calculated resistance:
                              </p>

                              <p className="mt-1 font-bold text-emerald-400">
                                {averageResistance.toFixed(
                                  2
                                )} Ω
                              </p>
                            </>
                          ) : (
                            <p className="text-sm text-slate-500">
                              Add observations to perform
                              calculations.
                            </p>
                          )}
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="10"
                        title="V-I Graph"
                        icon={faChartLine}
                        isDark={isDark}
                      >
                        <div
                          className={`rounded-2xl border p-4 ${borderColor} ${
                            isDark
                              ? "bg-[#020b1c]"
                              : "bg-slate-50"
                          }`}
                        >
                          <SimpleGraph
                            observations={observations}
                            isDark={isDark}
                          />
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="11"
                        title="Result"
                        icon={faCheck}
                        isDark={isDark}
                      >
                        <div
                          className={`rounded-2xl border p-5 ${
                            isDark
                              ? "border-emerald-500/30 bg-emerald-500/5"
                              : "border-emerald-200 bg-emerald-50"
                          }`}
                        >
                          <div className="flex gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                              <FontAwesomeIcon
                                icon={faCheck}
                              />
                            </div>

                            <div>
                              <p className="font-bold text-emerald-400">
                                Experiment Result
                              </p>

                              <p
                                className={`mt-2 leading-7 ${mutedText}`}
                              >
                                The relationship between voltage
                                and current was studied and
                                Ohm&apos;s Law was verified
                                experimentally. The resistance
                                remained approximately constant
                                for the recorded observations.
                              </p>
                            </div>
                          </div>
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="12"
                        title="Precautions"
                        icon={faTriangleExclamation}
                        isDark={isDark}
                      >
                        <ol className="list-decimal space-y-2 pl-5">
                          <li>
                            Ammeter should be connected in
                            series.
                          </li>

                          <li>
                            Voltmeter should be connected in
                            parallel.
                          </li>

                          <li>
                            Connections should be tight and
                            correct.
                          </li>

                          <li>
                            Avoid excessive current through
                            the resistor.
                          </li>

                          <li>
                            Read measuring instruments without
                            parallax error.
                          </li>
                        </ol>
                      </ManualSection>

                      <ManualSection
                        number="13"
                        title="Sources of Error"
                        icon={faTriangleExclamation}
                        isDark={isDark}
                      >
                        <ol className="list-decimal space-y-2 pl-5">
                          <li>Instrumental error.</li>
                          <li>Loose electrical connections.</li>
                          <li>Heating of the resistor.</li>
                          <li>Parallax error.</li>
                          <li>Variation in supply voltage.</li>
                        </ol>
                      </ManualSection>

                      <ManualSection
                        number="14"
                        title="Viva-Voce Questions"
                        icon={faBookOpen}
                        isDark={isDark}
                      >
                        <div className="space-y-4">
                          <VivaQuestion
                            question="What is Ohm's Law?"
                            answer="At constant temperature, current through a conductor is directly proportional to the potential difference across it."
                          />

                          <VivaQuestion
                            question="What is the SI unit of resistance?"
                            answer="The SI unit of resistance is Ohm (Ω)."
                          />

                          <VivaQuestion
                            question="How is an ammeter connected?"
                            answer="An ammeter is connected in series with the circuit."
                          />

                          <VivaQuestion
                            question="How is a voltmeter connected?"
                            answer="A voltmeter is connected in parallel across the component."
                          />

                          <VivaQuestion
                            question="What happens to current if resistance increases at constant voltage?"
                            answer="Current decreases because I = V/R."
                          />
                        </div>
                      </ManualSection>

                      <ManualSection
                        number="15"
                        title="Conclusion"
                        icon={faCheck}
                        isDark={isDark}
                      >
                        <p>
                          The experiment successfully demonstrates
                          the relationship between voltage, current
                          and resistance. The recorded observations
                          support Ohm&apos;s Law and show that, for
                          a constant resistance, current varies
                          directly with voltage.
                        </p>
                      </ManualSection>
                    </div>

                    {/* SIGNATURE AREA */}
                    <div
                      className={`mt-8 grid gap-8 rounded-2xl border p-7 sm:grid-cols-3 ${borderColor}`}
                    >
                      <SignatureBox label="Student Signature" />

                      <SignatureBox label="Faculty Signature" />

                      <SignatureBox label="Date" />
                    </div>

                    <div className="h-10" />
                  </div>
                </section>

                {/* =================================================
                    RIGHT INTERACTIVE EXPERIMENT
                ================================================== */}

                <aside
                  id="interactive-experiment"
                  className={`interactive-panel min-h-0 overflow-y-auto overscroll-contain border-l ${borderColor} ${
                    isDark
                      ? "bg-[#020b1c]"
                      : "bg-[#f7fbff]"
                  }`}
                >
                  <div className="p-4 lg:p-5">
                    {/* HEADER */}
                    <div
                      className={`sticky top-0 z-20 mb-4 flex items-center justify-between rounded-2xl border p-4 backdrop-blur-xl ${borderColor} ${
                        isDark
                          ? "bg-[#06142d]/95"
                          : "bg-white/95"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                          <FontAwesomeIcon
                            icon={faFlask}
                          />
                        </div>

                        <div>
                          <h2
                            className={`font-black ${headingText}`}
                          >
                            Interactive Experiment
                          </h2>

                          <p className="text-xs text-slate-500">
                            Ohm&apos;s Law Simulator
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={runExperiment}
                        className="hidden items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-black text-[#02101f] sm:flex"
                      >
                        <FontAwesomeIcon icon={faPlay} />
                        Perform Experiment
                      </button>
                    </div>

                    {/* CONTROLS */}
                    <div
                      className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">
                          Adjust Voltage (V)
                        </span>

                        <span className="rounded-lg bg-cyan-500/10 px-3 py-1.5 text-sm font-bold text-cyan-400">
                          {voltage.toFixed(1)} V
                        </span>
                      </div>

                      <input
                        type="range"
                        min="0"
                        max="10"
                        step="0.1"
                        value={voltage}
                        onChange={(event) =>
                          setVoltage(
                            Number(event.target.value)
                          )
                        }
                        className="mt-4 w-full accent-cyan-400"
                      />

                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>0</span>
                        <span>10</span>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                      <div
                        className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">
                            Resistance
                          </span>

                          <select
                            value={resistance}
                            onChange={(event) =>
                              setResistance(
                                Number(event.target.value)
                              )
                            }
                            className={`rounded-lg border px-3 py-2 text-sm outline-none ${inputClass}`}
                          >
                            <option value={5}>5 Ω</option>
                            <option value={10}>10 Ω</option>
                            <option value={15}>15 Ω</option>
                            <option value={20}>20 Ω</option>
                          </select>
                        </div>
                      </div>

                      <div
                        className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                      >
                        <p className="text-sm font-semibold">
                          Current (I)
                        </p>

                        <p className="mt-2 text-3xl font-black text-cyan-400">
                          {current.toFixed(2)} A
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          I = V / R
                        </p>
                      </div>
                    </div>

                    {/* 3D SCENE */}
                    <div
                      className={`mt-4 overflow-hidden rounded-2xl border ${borderColor} ${cardBackground}`}
                    >
                      <div className="flex items-center justify-between border-b border-blue-900/40 px-4 py-3">
                        <div>
                          <p className="font-bold">
                            3D Laboratory
                          </p>

                          <p className="text-[11px] text-slate-500">
                            Drag to rotate • Scroll to zoom
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                            isRunning
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                              : "border-slate-700 bg-slate-900/30 text-slate-500"
                          }`}
                        >
                          {isRunning
                            ? "● CIRCUIT ON"
                            : "● CIRCUIT OFF"}
                        </span>
                      </div>

                      <div className="scene-viewport min-h-[310px]">
                        <OhmLawScene
                          voltage={voltage}
                          resistance={resistance}
                          isRunning={isRunning}
                          switchOn={switchOn}
                          onSwitchToggle={() => {
                            const nextState =
                              !switchOn;

                            setSwitchOn(nextState);
                            setIsRunning(nextState);
                          }}
                        />
                      </div>
                    </div>

                    {/* OBSERVATION */}
                    <div
                      className={`mt-4 rounded-2xl border ${borderColor} ${cardBackground}`}
                    >
                      <div className="flex items-center justify-between border-b border-blue-900/40 px-4 py-3">
                        <div>
                          <p className="font-bold">
                            Observation Table
                          </p>

                          <p className="text-[11px] text-slate-500">
                            Experimental readings
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={addObservation}
                          className="rounded-lg border border-cyan-500/30 px-3 py-1.5 text-xs font-bold text-cyan-400 hover:bg-cyan-500/10"
                        >
                          + Add Row
                        </button>
                      </div>

                      <div className="overflow-x-auto p-3">
                        <table className="w-full min-w-[500px] border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-950/40">
                              <th className="border border-slate-700/30 px-3 py-2">
                                S.No.
                              </th>

                              <th className="border border-slate-700/30 px-3 py-2">
                                Voltage
                              </th>

                              <th className="border border-slate-700/30 px-3 py-2">
                                Current
                              </th>

                              <th className="border border-slate-700/30 px-3 py-2">
                                R
                              </th>

                              <th className="border border-slate-700/30 px-3 py-2">
                                Action
                              </th>
                            </tr>
                          </thead>

                          <tbody>
                            {observations.map(
                              (observation) => (
                                <tr key={observation.id}>
                                  <td className="border border-slate-700/30 px-3 py-2 text-center">
                                    {observation.id}
                                  </td>

                                  <td className="border border-slate-700/30 px-3 py-2 text-center">
                                    {observation.voltage.toFixed(
                                      1
                                    )}{" "}
                                    V
                                  </td>

                                  <td className="border border-slate-700/30 px-3 py-2 text-center text-cyan-400">
                                    {observation.current.toFixed(
                                      2
                                    )}{" "}
                                    A
                                  </td>

                                  <td className="border border-slate-700/30 px-3 py-2 text-center text-orange-400">
                                    {observation.resistance.toFixed(
                                      1
                                    )}{" "}
                                    Ω
                                  </td>

                                  <td className="border border-slate-700/30 px-3 py-2 text-center">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeObservation(
                                          observation.id
                                        )
                                      }
                                      className="text-red-400 hover:text-red-300"
                                    >
                                      ×
                                    </button>
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* GRAPH + CALCULATIONS */}
                    <div className="mt-4 grid gap-4">
                      <div
                        className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div>
                            <p className="font-bold">
                              Graph
                            </p>

                            <p className="text-[11px] text-slate-500">
                              V vs I relationship
                            </p>
                          </div>

                          <FontAwesomeIcon
                            icon={faChartLine}
                            className="text-purple-400"
                          />
                        </div>

                        <SimpleGraph
                          observations={observations}
                          isDark={isDark}
                        />
                      </div>

                      <div
                        className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                      >
                        <div className="mb-3 flex items-center gap-2">
                          <FontAwesomeIcon
                            icon={faCalculator}
                            className="text-purple-400"
                          />

                          <p className="font-bold">
                            Calculations
                          </p>
                        </div>

                        <div
                          className={`rounded-xl border p-4 text-center ${borderColor} ${
                            isDark
                              ? "bg-[#020b1c]"
                              : "bg-blue-50"
                          }`}
                        >
                          <p className="text-xl font-black text-cyan-400">
                            R = V / I
                          </p>

                          <p className="mt-3 text-xs text-slate-500">
                            For current reading
                          </p>

                          <p className="mt-2 font-semibold">
                            R = {voltage.toFixed(1)} /{" "}
                            {current.toFixed(2)}
                          </p>

                          <p className="mt-2 text-xl font-black text-cyan-400">
                            R ≈{" "}
                            {resistance.toFixed(2)} Ω
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* PRECAUTIONS */}
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div
                        className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                      >
                        <div className="flex items-center gap-2">
                          <FontAwesomeIcon
                            icon={faTriangleExclamation}
                            className="text-orange-400"
                          />

                          <p className="font-bold">
                            Precautions
                          </p>
                        </div>

                        <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-5 text-slate-400">
                          <li>
                            Ammeter in series.
                          </li>

                          <li>
                            Voltmeter in parallel.
                          </li>

                          <li>
                            Keep connections tight.
                          </li>

                          <li>
                            Avoid excessive current.
                          </li>
                        </ol>
                      </div>

                      <div
                        className={`rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                      >
                        <div className="flex items-center gap-2">
                          <FontAwesomeIcon
                            icon={faTriangleExclamation}
                            className="text-orange-400"
                          />

                          <p className="font-bold">
                            Sources of Error
                          </p>
                        </div>

                        <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-5 text-slate-400">
                          <li>
                            Instrumental error.
                          </li>

                          <li>
                            Loose connections.
                          </li>

                          <li>
                            Heating effect.
                          </li>

                          <li>
                            Parallax error.
                          </li>
                        </ol>
                      </div>
                    </div>

                    {/* VIVA */}
                    <div
                      className={`mt-4 rounded-2xl border p-4 ${borderColor} ${cardBackground}`}
                    >
                      <div className="flex items-center gap-2">
                        <FontAwesomeIcon
                          icon={faBookOpen}
                          className="text-purple-400"
                        />

                        <p className="font-bold">
                          Viva-Voce Questions
                        </p>
                      </div>

                      <div className="mt-4">
                        <p className="text-sm font-semibold">
                          Q1. What is Ohm&apos;s Law?
                        </p>

                        <div className="mt-3 space-y-2 text-xs">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="viva"
                            />
                            A) V = IR
                          </label>

                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="viva"
                            />
                            B) I = VR
                          </label>

                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="viva"
                            />
                            C) R = VI
                          </label>

                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="viva"
                            />
                            D) V = I²R
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* RESULT - LAST SECTION */}
                    <div
                      className={`mt-4 rounded-2xl border ${
                        isDark
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-emerald-200 bg-emerald-50"
                      } p-5`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                            <FontAwesomeIcon
                              icon={faCheck}
                            />
                          </div>

                          <div>
                            <p className="font-black text-emerald-400">
                              Result
                            </p>

                            <p
                              className={`mt-2 text-sm leading-6 ${mutedText}`}
                            >
                              The relationship between voltage
                              and current was studied and
                              Ohm&apos;s Law was verified
                              experimentally.
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-center">
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">
                            Status
                          </p>

                          <p className="mt-1 font-black text-emerald-400">
                            Completed
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* IMPORTANT:
                        Nothing below Result.
                        Therefore right panel ends at Result.
                    */}
                    <div className="h-6" />
                  </div>
                </aside>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* =========================================================
          PRINT DOCUMENT
      ========================================================== */}

      <div className="print-only print-document">
        <div className="print-page">
          {/* PRINT HEADER */}
          <div className="print-header">
            <div>
              <p className="print-kicker">
                VIRTUAL STEM LABORATORY
              </p>

              <h1>OHM&apos;S LAW</h1>

              <p>
                Experiment No. 01 • Physics Laboratory
              </p>
            </div>

            <div className="print-header-right">
              <strong>Physics Lab</strong>
              <span>BCA • Semester III</span>
            </div>
          </div>

          {/* STUDENT DETAILS */}
          <section className="print-card">
            <div className="print-card-title">
              Student Information
            </div>

            <div className="print-student-grid">
              <PrintField
                label="Student Name"
                value={student.studentName}
              />

              <PrintField
                label="Roll No."
                value={student.rollNo}
              />

              <PrintField
                label="Enrollment No."
                value={student.enrollmentNo}
              />

              <PrintField
                label="Date"
                value={formatDate(student.date)}
              />

              <PrintField
                label="Course"
                value={student.course}
              />

              <PrintField
                label="Semester"
                value={student.semester}
              />

              <PrintField
                label="Subject"
                value={student.subject}
              />

              <PrintField
                label="Faculty"
                value={student.faculty}
              />
            </div>
          </section>

          {/* INDEX */}
          <section className="print-card">
            <div className="print-card-title">
              Index
            </div>

            <div className="print-index-grid">
              {manualSections.map(
                (section, index) => (
                  <div
                    key={section}
                    className="print-index-item"
                  >
                    <span>{index + 1}</span>
                    <strong>{section}</strong>
                  </div>
                )
              )}
            </div>
          </section>

          <PrintSection number="1" title="Aim">
            <p>
              To study the relationship between potential
              difference (V) and current (I) through a resistor
              and verify Ohm&apos;s Law.
            </p>
          </PrintSection>

          <PrintSection
            number="2"
            title="Learning Objectives"
          >
            <ul>
              <li>
                Understand the concept of Ohm&apos;s Law.
              </li>
              <li>
                Learn to set up a simple electric circuit.
              </li>
              <li>
                Measure voltage and current and analyze the
                results.
              </li>
              <li>
                Understand the relationship between
                resistance, voltage and current.
              </li>
            </ul>
          </PrintSection>

          <PrintSection
            number="3"
            title="Apparatus / Materials Required"
          >
            <ul>
              <li>DC Power Supply (0–10 V)</li>
              <li>Ammeter (0–1 A)</li>
              <li>Voltmeter (0–10 V)</li>
              <li>Resistor (10 Ω)</li>
              <li>Connecting Wires</li>
              <li>Switch</li>
            </ul>
          </PrintSection>

          <PrintSection
            number="4"
            title="Theory / Principle"
          >
            <p>
              Ohm&apos;s Law states that at constant temperature,
              the current (I) flowing through a conductor is
              directly proportional to the potential difference
              (V) across it.
            </p>

            <div className="print-formula">
              V ∝ I &nbsp;&nbsp; ⇒ &nbsp;&nbsp; V = I × R
            </div>

            <p>
              Where V is potential difference in volts, I is
              current in amperes and R is resistance in ohms.
            </p>
          </PrintSection>

          <PrintSection
            number="5"
            title="Formula / Equations"
          >
            <div className="print-formula-grid">
              <div>V = I × R</div>
              <div>I = V / R</div>
              <div>R = V / I</div>
            </div>
          </PrintSection>

          {/* 3D SNAPSHOT */}
          <PrintSection
            number="6"
            title="Experimental Setup / Circuit Diagram"
          >
            <div className="print-image-frame">
              <img
                src={printSnapshot}
                alt="Ohm's Law 3D experimental setup"
              />
            </div>

            <p className="print-caption">
              Fig. 1 — Experimental setup / 3D virtual
              laboratory representation for verification of
              Ohm&apos;s Law.
            </p>
          </PrintSection>

          <PrintSection number="7" title="Procedure">
            <ol>
              <li>
                Connect the DC power supply, ammeter,
                resistor and switch in series.
              </li>

              <li>
                Connect the voltmeter in parallel across the
                resistor.
              </li>

              <li>
                Keep the resistance constant and switch on
                the circuit.
              </li>

              <li>
                Apply a suitable voltage using the DC
                supply.
              </li>

              <li>
                Note the corresponding current through the
                ammeter.
              </li>

              <li>
                Repeat the observation for different
                voltage values.
              </li>

              <li>
                Calculate resistance using R = V/I for each
                reading.
              </li>

              <li>
                Plot the voltage-current graph and verify the
                relationship.
              </li>
            </ol>
          </PrintSection>

          <PrintSection
            number="8"
            title="Observation Table"
          >
            <table className="print-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Voltage (V)</th>
                  <th>Current (A)</th>
                  <th>Resistance (Ω)</th>
                </tr>
              </thead>

              <tbody>
                {observations.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.voltage.toFixed(1)}</td>
                    <td>{item.current.toFixed(2)}</td>
                    <td>
                      {item.resistance.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PrintSection>

          <PrintSection
            number="9"
            title="Calculations"
          >
            <p>
              Using Ohm&apos;s Law:
            </p>

            <div className="print-formula">
              R = V / I
            </div>

            {observations.length > 0 && (
              <p>
                For the first reading:
                <br />
                R ={" "}
                {observations[0].voltage.toFixed(1)} /{" "}
                {observations[0].current.toFixed(2)}
                {" = "}
                <strong>
                  {observations[0].resistance.toFixed(2)} Ω
                </strong>
              </p>
            )}

            <p>
              Average observed resistance ={" "}
              <strong>
                {averageResistance.toFixed(2)} Ω
              </strong>
            </p>
          </PrintSection>

          <PrintSection number="10" title="V-I Graph">
            <div className="print-graph">
              <SimpleGraph
                observations={observations}
                isDark={false}
                printMode
              />
            </div>
          </PrintSection>

          <PrintSection number="11" title="Result">
            <div className="print-result">
              <strong>Experiment Completed</strong>

              <p>
                The relationship between voltage and current
                was studied and Ohm&apos;s Law was verified
                experimentally. The resistance remained
                approximately constant for the recorded
                observations.
              </p>
            </div>
          </PrintSection>

          <PrintSection
            number="12"
            title="Precautions"
          >
            <ol>
              <li>
                Ammeter should be connected in series.
              </li>
              <li>
                Voltmeter should be connected in parallel.
              </li>
              <li>
                Connections should be tight and correct.
              </li>
              <li>
                Avoid excessive current through the
                resistor.
              </li>
              <li>
                Avoid parallax error while taking readings.
              </li>
            </ol>
          </PrintSection>

          <PrintSection
            number="13"
            title="Sources of Error"
          >
            <ol>
              <li>Instrumental error.</li>
              <li>Loose electrical connections.</li>
              <li>Heating of the resistor.</li>
              <li>Parallax error.</li>
              <li>Variation in supply voltage.</li>
            </ol>
          </PrintSection>

          <PrintSection
            number="14"
            title="Viva-Voce Questions"
          >
            <div className="print-viva">
              <p>
                <strong>Q1.</strong> What is Ohm&apos;s Law?
              </p>

              <p>
                <strong>Ans:</strong> At constant temperature,
                current through a conductor is directly
                proportional to the potential difference
                across it.
              </p>

              <p>
                <strong>Q2.</strong> What is the SI unit of
                resistance?
              </p>

              <p>
                <strong>Ans:</strong> Ohm (Ω).
              </p>

              <p>
                <strong>Q3.</strong> How is an ammeter
                connected?
              </p>

              <p>
                <strong>Ans:</strong> An ammeter is connected
                in series.
              </p>

              <p>
                <strong>Q4.</strong> How is a voltmeter
                connected?
              </p>

              <p>
                <strong>Ans:</strong> A voltmeter is
                connected in parallel.
              </p>

              <p>
                <strong>Q5.</strong> What happens to current
                if resistance increases at constant voltage?
              </p>

              <p>
                <strong>Ans:</strong> Current decreases because
                I = V/R.
              </p>
            </div>
          </PrintSection>

          <PrintSection
            number="15"
            title="Conclusion"
          >
            <p>
              The experiment successfully demonstrates the
              relationship between voltage, current and
              resistance. The recorded observations support
              Ohm&apos;s Law and show that, for a constant
              resistance, current varies directly with voltage.
            </p>
          </PrintSection>

          {/* SIGNATURES */}
          <section className="print-signatures">
            <div>
              <div className="signature-line" />
              <p>Student Signature</p>
            </div>

            <div>
              <div className="signature-line" />
              <p>Faculty Signature</p>
            </div>

            <div>
              <div className="signature-line" />
              <p>Date</p>
            </div>
          </section>

          <footer className="print-footer">
            Virtual STEM Lab • Physics Laboratory •
            Ohm&apos;s Law
          </footer>
        </div>
      </div>

      {/* =========================================================
          PRINT STYLES
      ========================================================== */}

      <style>
        {`
          .manual-scroll,
          .interactive-panel {
            scrollbar-width: thin;
            scrollbar-color: rgba(34, 211, 238, 0.35) transparent;
            scroll-behavior: smooth;
          }

          .manual-scroll::-webkit-scrollbar,
          .interactive-panel::-webkit-scrollbar {
            width: 8px;
          }

          .manual-scroll::-webkit-scrollbar-track,
          .interactive-panel::-webkit-scrollbar-track {
            background: transparent;
          }

          .manual-scroll::-webkit-scrollbar-thumb,
          .interactive-panel::-webkit-scrollbar-thumb {
            border-radius: 999px;
            background: rgba(34, 211, 238, 0.28);
          }

          .manual-scroll::-webkit-scrollbar-thumb:hover,
          .interactive-panel::-webkit-scrollbar-thumb:hover {
            background: rgba(34, 211, 238, 0.5);
          }

          /* Keep the 3D laboratory large and readable without
             changing the manual scroll area or the rest of the page. */
          .scene-viewport > div {
            height: 500px !important;
          }

          @media (max-width: 1535px) and (min-width: 1280px) {
            .scene-viewport > div {
              height: 470px !important;
            }
          }

          @media (max-width: 1279px) {
            .scene-viewport > div {
              height: 520px !important;
            }
          }

          .print-only {
            display: none;
          }

          @media print {
            @page {
              size: A4;
              margin: 12mm;
            }

            html,
            body,
            #root {
              width: 100% !important;
              min-width: 0 !important;
              height: auto !important;
              overflow: visible !important;
              background: white !important;
            }

            body {
              margin: 0 !important;
              padding: 0 !important;
              color: #111827 !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .no-print {
              display: none !important;
            }

            .print-only {
              display: block !important;
            }

            .print-document {
              width: 100%;
              color: #111827;
              background: white;
              font-family:
                Arial,
                Helvetica,
                sans-serif;
              font-size: 11pt;
              line-height: 1.55;
            }

            .print-page {
              width: 100%;
            }

            .print-header {
              display: flex;
              justify-content: space-between;
              gap: 20px;
              padding-bottom: 12px;
              margin-bottom: 16px;
              border-bottom: 2px solid #0f172a;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .print-header h1 {
              margin: 3px 0 4px;
              font-family: Georgia, "Times New Roman", serif;
              font-size: 28pt;
              line-height: 1;
              letter-spacing: 0.02em;
              color: #0f172a;
            }

            .print-header p {
              margin: 0;
              color: #475569;
            }

            .print-kicker {
              font-size: 8pt !important;
              font-weight: 800;
              letter-spacing: 0.18em;
              color: #0891b2 !important;
            }

            .print-header-right {
              display: flex;
              flex-direction: column;
              justify-content: center;
              text-align: right;
              font-size: 9pt;
              color: #334155;
            }

            .print-card {
              margin-bottom: 14px;
              padding: 13px;
              border: 1px solid #94a3b8;
              border-radius: 8px;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .print-card-title {
              margin-bottom: 10px;
              padding-bottom: 6px;
              border-bottom: 1px solid #cbd5e1;
              font-weight: 800;
              font-size: 12pt;
              color: #0f172a;
            }

            .print-student-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              column-gap: 22px;
              row-gap: 8px;
            }

            .print-field {
              display: flex;
              gap: 5px;
              min-height: 20px;
            }

            .print-field-label {
              min-width: 95px;
              font-weight: 700;
              color: #1e293b;
            }

            .print-field-value {
              flex: 1;
              min-height: 19px;
              border-bottom: 1px solid #64748b;
              color: #111827;
            }

            .print-index-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              column-gap: 20px;
              row-gap: 4px;
            }

            .print-index-item {
              display: flex;
              gap: 8px;
              align-items: center;
              min-height: 25px;
              border-bottom: 1px dotted #cbd5e1;
            }

            .print-index-item span {
              display: inline-flex;
              width: 20px;
              height: 20px;
              align-items: center;
              justify-content: center;
              border-radius: 50%;
              background: #e0f2fe;
              color: #0369a1;
              font-size: 8pt;
              font-weight: 800;
            }

            .print-section {
              margin-bottom: 16px;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .print-section-title {
              display: flex;
              align-items: center;
              gap: 8px;
              margin-bottom: 7px;
              padding-bottom: 5px;
              border-bottom: 1px solid #cbd5e1;
              font-family: Georgia, "Times New Roman", serif;
              font-size: 13pt;
              color: #0f172a;
            }

            .print-number {
              display: inline-flex;
              width: 24px;
              height: 24px;
              align-items: center;
              justify-content: center;
              border-radius: 5px;
              background: #0e7490;
              color: white;
              font-family: Arial, sans-serif;
              font-size: 9pt;
              font-weight: 800;
            }

            .print-section p {
              margin: 5px 0;
            }

            .print-section ul,
            .print-section ol {
              margin: 5px 0;
              padding-left: 22px;
            }

            .print-section li {
              margin-bottom: 4px;
            }

            .print-formula {
              margin: 9px 0;
              padding: 9px;
              border: 1px solid #bae6fd;
              border-radius: 6px;
              background: #f0f9ff;
              text-align: center;
              font-family: Georgia, "Times New Roman", serif;
              font-size: 14pt;
              font-weight: 700;
              color: #0f172a;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .print-formula-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 8px;
            }

            .print-formula-grid div {
              padding: 12px 5px;
              border: 1px solid #bae6fd;
              border-radius: 6px;
              background: #f0f9ff;
              text-align: center;
              font-weight: 800;
              font-size: 12pt;
            }

            .print-image-frame {
              width: 100%;
              min-height: 220px;
              padding: 7px;
              border: 1px solid #94a3b8;
              border-radius: 7px;
              background: #f8fafc;
              text-align: center;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .print-image-frame img {
              display: block;
              width: 100%;
              max-height: 330px;
              object-fit: contain;
              margin: 0 auto;
            }

            .print-caption {
              margin-top: 5px !important;
              text-align: center;
              font-size: 8.5pt;
              color: #475569;
            }

            .print-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 9.5pt;
            }

            .print-table th,
            .print-table td {
              border: 1px solid #64748b;
              padding: 6px 8px;
              text-align: center;
            }

            .print-table th {
              background: #e0f2fe;
              color: #0f172a;
              font-weight: 800;
            }

            .print-graph {
              width: 100%;
              max-width: 650px;
              margin: 0 auto;
            }

            .print-result {
              padding: 10px 12px;
              border: 1px solid #86efac;
              border-radius: 7px;
              background: #f0fdf4;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .print-result strong {
              color: #166534;
            }

            .print-viva {
              padding: 10px 12px;
              border: 1px solid #cbd5e1;
              border-radius: 7px;
            }

            .print-viva p {
              margin: 5px 0;
            }

            .print-signatures {
              display: grid;
              grid-template-columns: 1fr 1fr 1fr;
              gap: 35px;
              margin-top: 45px;
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .signature-line {
              height: 35px;
              border-bottom: 1px solid #334155;
            }

            .print-signatures p {
              margin-top: 5px;
              text-align: center;
              font-size: 9pt;
              color: #475569;
            }

            .print-footer {
              margin-top: 30px;
              padding-top: 8px;
              border-top: 1px solid #cbd5e1;
              text-align: center;
              font-size: 8pt;
              color: #64748b;
            }

            img,
            table,
            .print-section {
              break-inside: avoid;
              page-break-inside: avoid;
            }
          }
        `}
      </style>
    </>
  );
}

/* =============================================================
   EDITABLE FIELD
============================================================= */

interface EditableFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  className?: string;
  onChange: (value: string) => void;
}

function EditableField({
  label,
  value,
  placeholder,
  type = "text",
  className = "",
  onChange,
}: EditableFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </span>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={`w-full rounded-xl border px-3.5 py-3 text-sm outline-none transition focus:ring-2 focus:ring-cyan-400/10 ${className}`}
      />
    </label>
  );
}

/* =============================================================
   MANUAL SECTION
============================================================= */

interface ManualSectionProps {
  number: string;
  title: string;
  icon: typeof faBookOpen;
  isDark: boolean;
  children: React.ReactNode;
}

function ManualSection({
  number,
  title,
  icon,
  isDark,
  children,
}: ManualSectionProps) {
  return (
    <section
      className={`rounded-2xl border p-6 shadow-sm ${
        isDark
          ? "border-blue-900/60 bg-[#071936]"
          : "border-blue-100 bg-white"
      }`}
    >
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 text-sm font-black text-cyan-400">
          {number}
        </div>

        <div className="flex items-center gap-2">
          <FontAwesomeIcon
            icon={icon}
            className="text-cyan-400"
          />

          <h2
            className={`text-xl font-black ${
              isDark
                ? "text-white"
                : "text-slate-900"
            }`}
          >
            {title}
          </h2>
        </div>
      </div>

      <div
        className={`text-sm leading-7 ${
          isDark
            ? "text-slate-300"
            : "text-slate-700"
        }`}
      >
        {children}
      </div>
    </section>
  );
}

/* =============================================================
   VIVA
============================================================= */

function VivaQuestion({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  return (
    <div className="rounded-xl border border-blue-900/30 bg-slate-950/20 p-4">
      <p className="font-semibold">
        {question}
      </p>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {answer}
      </p>
    </div>
  );
}

/* =============================================================
   SIGNATURE
============================================================= */

function SignatureBox({
  label,
}: {
  label: string;
}) {
  return (
    <div>
      <div className="h-10 border-b border-slate-500" />

      <p className="mt-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
    </div>
  );
}

/* =============================================================
   PRINT FIELD
============================================================= */

function PrintField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="print-field">
      <span className="print-field-label">
        {label}:
      </span>

      <span className="print-field-value">
        {value || " "}
      </span>
    </div>
  );
}

/* =============================================================
   PRINT SECTION
============================================================= */

function PrintSection({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="print-section">
      <h2 className="print-section-title">
        <span className="print-number">
          {number}
        </span>

        {title}
      </h2>

      {children}
    </section>
  );
}

/* =============================================================
   GRAPH
============================================================= */

function SimpleGraph({
  observations,
  isDark,
  printMode = false,
}: {
  observations: Observation[];
  isDark: boolean;
  printMode?: boolean;
}) {
  const width = 700;
  const height = 320;

  const paddingLeft = 65;
  const paddingRight = 25;
  const paddingTop = 25;
  const paddingBottom = 55;

  const plotWidth =
    width - paddingLeft - paddingRight;

  const plotHeight =
    height - paddingTop - paddingBottom;

  const maxVoltage = Math.max(
    5,
    ...observations.map(
      (item) => item.voltage
    )
  );

  const maxCurrent = Math.max(
    0.5,
    ...observations.map(
      (item) => item.current
    )
  );

  const x = (value: number) =>
    paddingLeft +
    (value / maxCurrent) * plotWidth;

  const y = (value: number) =>
    height -
    paddingBottom -
    (value / maxVoltage) * plotHeight;

  const points = observations
    .map(
      (item) =>
        `${x(item.current)},${y(item.voltage)}`
    )
    .join(" ");

  const axisColor = printMode
    ? "#334155"
    : isDark
      ? "#334155"
      : "#94a3b8";

  const textColor = printMode
    ? "#334155"
    : isDark
      ? "#cbd5e1"
      : "#475569";

  const gridColor = printMode
    ? "#cbd5e1"
    : isDark
      ? "#1e3a5f"
      : "#dbeafe";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      role="img"
      aria-label="Voltage versus current graph"
    >
      {/* Grid */}
      {Array.from({ length: 6 }).map(
        (_, index) => {
          const yy =
            paddingTop +
            (plotHeight / 5) * index;

          return (
            <line
              key={`h-${index}`}
              x1={paddingLeft}
              x2={width - paddingRight}
              y1={yy}
              y2={yy}
              stroke={gridColor}
              strokeWidth="1"
            />
          );
        }
      )}

      {Array.from({ length: 6 }).map(
        (_, index) => {
          const xx =
            paddingLeft +
            (plotWidth / 5) * index;

          return (
            <line
              key={`v-${index}`}
              x1={xx}
              x2={xx}
              y1={paddingTop}
              y2={height - paddingBottom}
              stroke={gridColor}
              strokeWidth="1"
            />
          );
        }
      )}

      {/* Axes */}
      <line
        x1={paddingLeft}
        x2={width - paddingRight}
        y1={height - paddingBottom}
        y2={height - paddingBottom}
        stroke={axisColor}
        strokeWidth="2"
      />

      <line
        x1={paddingLeft}
        x2={paddingLeft}
        y1={paddingTop}
        y2={height - paddingBottom}
        stroke={axisColor}
        strokeWidth="2"
      />

      {/* Data line */}
      {observations.length > 1 && (
        <polyline
          points={points}
          fill="none"
          stroke="#0891b2"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Points */}
      {observations.map((item) => (
        <circle
          key={item.id}
          cx={x(item.current)}
          cy={y(item.voltage)}
          r="5"
          fill="#06b6d4"
          stroke={
            printMode
              ? "#ffffff"
              : "#020617"
          }
          strokeWidth="2"
        />
      ))}

      {/* X label */}
      <text
        x={width / 2}
        y={height - 10}
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        fill={textColor}
      >
        Current (I) in Ampere
      </text>

      {/* Y label */}
      <text
        x="16"
        y={height / 2}
        textAnchor="middle"
        transform={`rotate(-90 16 ${
          height / 2
        })`}
        fontSize="13"
        fontWeight="700"
        fill={textColor}
      >
        Voltage (V)
      </text>

      {/* Title */}
      <text
        x={width / 2}
        y="17"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill={textColor}
      >
        V vs I Graph
      </text>
    </svg>
  );
}

/* =============================================================
   DATE
============================================================= */

function formatDate(value: string) {
  if (!value) {
    return "";
  }

  const date = new Date(
    `${value}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default OhmsLawManual;