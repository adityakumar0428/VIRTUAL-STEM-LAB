import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faBookOpen, faCheck, faFlask, faRotateLeft, faVial } from "@fortawesome/free-solid-svg-icons";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import ChemicalReactionsScene, { type ChemicalAction } from "../components/ChemicalReactionsScene";
import { useTheme } from "../context/ThemeContext";

const steps: { id: ChemicalAction; title: string; instruction: string; hint: string }[] = [
  { id: "test-tube", title: "Select the test tube", instruction: "Click the test tube in the centre of the workbench.", hint: "Start by selecting the reaction vessel." },
  { id: "bicarbonate", title: "Add sodium bicarbonate", instruction: "Click the blue NaHCO₃ bottle to add the reactant.", hint: "The blue bottle contains sodium bicarbonate." },
  { id: "vinegar", title: "Add vinegar", instruction: "Click the pink CH₃COOH bottle to add the second reactant.", hint: "Vinegar provides acetic acid for the reaction." },
  { id: "observe", title: "Observe the reaction", instruction: "Click the beaker and observe the gas bubbles and reaction state.", hint: "A visible gas evolution indicates a chemical change." },
];

function ChemicalReactionsLab() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [mode, setMode] = useState<"guided" | "explore">("guided");
  const [completedActions, setCompletedActions] = useState<ChemicalAction[]>([]);
  const [selectedAction, setSelectedAction] = useState<ChemicalAction | null>(null);
  const [resultRecorded, setResultRecorded] = useState(false);

  const currentStepIndex = useMemo(() => {
    const index = steps.findIndex((step) => !completedActions.includes(step.id));
    return index === -1 ? steps.length - 1 : index;
  }, [completedActions]);

  const currentStep = steps[currentStepIndex];
  const reactionActive = completedActions.includes("bicarbonate") && completedActions.includes("vinegar");
  const experimentComplete = completedActions.length === steps.length;

  const handleAction = (action: ChemicalAction) => {
    setSelectedAction(action);

    if (mode === "explore") {
      if (action === "bicarbonate" || action === "vinegar") {
        setCompletedActions((previous) => previous.includes(action) ? previous : [...previous, action]);
      }
      if (action === "test-tube" || action === "observe") {
        setCompletedActions((previous) => previous.includes(action) ? previous : [...previous, action]);
      }
      return;
    }

    const expected = currentStep?.id;
    if (action !== expected) return;

    setCompletedActions((previous) => [...previous, action]);
  };

  const reset = () => {
    setCompletedActions([]);
    setSelectedAction(null);
    setResultRecorded(false);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-[#020617] text-white" : "bg-[#f4f8ff] text-slate-900"}`}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <TopNav />

          <section className={`border-b ${isDark ? "border-blue-950/60 bg-[#06142d]" : "border-blue-100 bg-white"}`}>
            <div className="flex flex-col gap-5 px-5 py-6 lg:px-8">
              <button type="button" onClick={() => navigate("/experiments")} className="flex w-fit items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300">
                <FontAwesomeIcon icon={faArrowLeft} /> Back to Experiments
              </button>
              <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-cyan-400">
                    <FontAwesomeIcon icon={faFlask} /> Chemistry Lab
                  </div>
                  <h1 className="text-3xl font-black tracking-tight lg:text-4xl">Chemical Reactions</h1>
                  <p className={`mt-2 max-w-3xl text-sm leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                    Perform an interactive acid–base reaction: add sodium bicarbonate and vinegar, then observe carbon dioxide bubbles and foam.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-1">
                  <button type="button" onClick={() => setMode("guided")} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${mode === "guided" ? "bg-cyan-500 text-slate-950" : isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>Guided Mode</button>
                  <button type="button" onClick={() => setMode("explore")} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${mode === "explore" ? "bg-cyan-500 text-slate-950" : isDark ? "text-slate-400 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>Explore Mode</button>
                </div>
              </div>
            </div>
          </section>

          <div className="grid gap-6 p-5 lg:p-8 2xl:grid-cols-[minmax(0,1fr)_370px]">
            <section className={`overflow-hidden rounded-3xl border ${isDark ? "border-blue-950/70 bg-[#06142d]" : "border-blue-100 bg-white shadow-sm"}`}>
              <div className={`flex items-center justify-between border-b px-5 py-4 ${isDark ? "border-blue-950/70" : "border-blue-100"}`}>
                <div>
                  <p className="text-sm font-black">3D Virtual Laboratory</p>
                  <p className={isDark ? "mt-1 text-xs text-slate-500" : "mt-1 text-xs text-slate-600"}>Drag to rotate • Scroll to zoom • Click equipment to interact</p>
                </div>
                <span className={`rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${experimentComplete ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : isDark ? "border-slate-700 bg-slate-900/40 text-slate-400" : "border-slate-200 bg-slate-100 text-slate-600"}`}>
                  {experimentComplete ? "Experiment Complete" : `${completedActions.length}/${steps.length} Steps`}
                </span>
              </div>
              <div className="p-3 sm:p-4">
                <ChemicalReactionsScene isDark={isDark} selectedAction={selectedAction} completedActions={completedActions} onAction={handleAction} reactionActive={reactionActive} />
              </div>
            </section>

            <aside className="space-y-5">
              <section className={`rounded-3xl border p-5 ${isDark ? "border-blue-950/70 bg-[#06142d]" : "border-blue-100 bg-white shadow-sm"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-400">{mode === "guided" ? "Guided Experiment" : "Free Exploration"}</p>
                    <h2 className="mt-2 text-xl font-black">{mode === "guided" ? currentStep?.title : "Explore the laboratory"}</h2>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400"><FontAwesomeIcon icon={faVial} /></div>
                </div>
                <p className={`mt-3 text-sm leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                  {mode === "guided" ? currentStep?.instruction : "Click the test tube, reagent bottles, and beaker to explore their interactive states."}
                </p>
                <div className={`mt-4 rounded-2xl border p-4 text-xs leading-5 ${isDark ? "border-blue-950/70 bg-[#020b1c] text-slate-400" : "border-blue-100 bg-blue-50 text-slate-600"}`}>
                  <strong className="text-cyan-400">Hint:</strong> {mode === "guided" ? currentStep?.hint : "Try adding both reagents and then inspect the reaction."}
                </div>
              </section>

              <section className={`rounded-3xl border p-5 ${isDark ? "border-blue-950/70 bg-[#06142d]" : "border-blue-100 bg-white shadow-sm"}`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-black">Experiment Steps</h2>
                  <button type="button" onClick={reset} className={`flex items-center gap-2 text-xs font-bold hover:text-cyan-400 ${isDark ? "text-slate-500" : "text-slate-600"}`}><FontAwesomeIcon icon={faRotateLeft} /> Reset</button>
                </div>
                <div className="mt-4 space-y-2">
                  {steps.map((step, index) => {
                    const done = completedActions.includes(step.id);
                    const active = mode === "guided" && index === currentStepIndex && !done;
                    return (
                      <div key={step.id} className={`flex items-center gap-3 rounded-2xl border px-3 py-3 transition ${done ? "border-emerald-500/20 bg-emerald-500/5" : active ? "border-cyan-500/30 bg-cyan-500/5" : isDark ? "border-blue-950/50 bg-[#071a38]" : "border-blue-100 bg-slate-50"}`}>
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${done ? "bg-emerald-500 text-white" : active ? "bg-cyan-500 text-slate-950" : isDark ? "bg-slate-800 text-slate-400" : "bg-slate-200 text-slate-600"}`}>{done ? <FontAwesomeIcon icon={faCheck} /> : index + 1}</div>
                        <div className="min-w-0"><p className="text-sm font-bold">{step.title}</p><p className={isDark ? "mt-0.5 text-[11px] text-slate-500" : "mt-0.5 text-[11px] text-slate-600"}>{done ? "Completed" : active ? "Current step" : "Locked"}</p></div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className={`rounded-3xl border p-5 ${isDark ? "border-blue-950/70 bg-[#06142d]" : "border-blue-100 bg-white shadow-sm"}`}>
                <div className="flex items-center gap-2"><FontAwesomeIcon icon={faBookOpen} className="text-cyan-400" /><h2 className="font-black">Observation</h2></div>
                <div className={`mt-4 rounded-2xl border p-4 ${isDark ? "border-blue-950/70 bg-[#020b1c]" : "border-blue-100 bg-blue-50"}`}>
                  {reactionActive ? (
                    <>
                      <p className="font-bold text-emerald-400">Gas evolution observed</p>
                      <p className={isDark ? "mt-1 text-xs leading-5 text-slate-500" : "mt-1 text-xs leading-5 text-slate-600"}>The reaction produces visible bubbles. This prototype treats the observation as evidence of a chemical change.</p>
                    </>
                  ) : <p className={isDark ? "text-xs leading-5 text-slate-500" : "text-xs leading-5 text-slate-600"}>Complete the reagent steps to unlock the reaction observation.</p>}
                </div>
                <button type="button" disabled={!experimentComplete} onClick={() => setResultRecorded(true)} className={`mt-3 w-full rounded-xl px-4 py-3 text-sm font-black transition ${experimentComplete ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400" : isDark ? "cursor-not-allowed bg-slate-800 text-slate-500" : "cursor-not-allowed bg-slate-200 text-slate-500"}`}>
                  {resultRecorded ? "✓ Result Recorded" : "Record Result"}
                </button>
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ChemicalReactionsLab;
