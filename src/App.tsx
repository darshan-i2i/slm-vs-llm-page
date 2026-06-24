import { useState } from 'react'
import './App.css'

interface VectorData {
  id: string
  name: string
  techSubtitle: string
  businessSubtitle: string
  measures: string
  definition: string
  tooltip: string
  slm: {
    status: 'MEASURED' | 'TARGET'
    value: string
    subtext: string
  }
  llm: {
    status: 'MEASURED' | 'TARGET'
    value: string
    subtext: string
  }
}

export default function App() {
  const [showComparison, setShowComparison] = useState(true)
  const [activeHoverRow, setActiveHoverRow] = useState<string | null>(null)
  
  // Simulation states
  const [sampleSize, setSampleSize] = useState(1250)
  const [isSimulating, setIsSimulating] = useState(false)
  const [hasRunAudit, setHasRunAudit] = useState(false)
  const [activeSimulationRowIndex, setActiveSimulationRowIndex] = useState<number | null>(null)
  const [currentCheckingDoc, setCurrentCheckingDoc] = useState<string>('')
  const [slmAccuracyVal, setSlmAccuracyVal] = useState(91.0)
  const [slmLatencyVal, setSlmLatencyVal] = useState(850)
  
  // 8 performance vectors framed around Quote vs Dec Page auditing
  const vectors: VectorData[] = [
    {
      id: 'accuracy',
      name: 'Accuracy & Catch Rate',
      techSubtitle: 'Field F1 & discrepancy detection',
      businessSubtitle: 'How reliably the pod catches errors between the Quote and the Dec Page.',
      measures: 'Field F1, doc-fully-correct, discrepancy F1, rating accuracy.',
      definition: 'Measures agent correctness on specialized carrier terms and nested tables.',
      tooltip: 'If a carrier issues a Dec Page that misses a $500 premium discount promised in the quote, this pod catches it instantly, saving your client money and protecting your agency from Errors & Omissions (E&O) claims.',
      slm: {
        status: 'MEASURED',
        value: `${slmAccuracyVal}%`,
        subtext: '91.0% Accuracy. Instantly flags missing premium discounts, wrong deductibles, or omitted riders unique to regional carrier forms.'
      },
      llm: {
        status: 'MEASURED',
        value: '76.0%',
        subtext: '76.0% Accuracy. Frequently misses fine-print exclusions and structural discrepancies on complex benefits schedules.'
      }
    },
    {
      id: 'confidence',
      name: 'Safe Automation Rate (Auto-Accept)',
      techSubtitle: 'Conformal confidence calibration',
      businessSubtitle: 'Knowing when a human needs to step in and review a policy mismatch.',
      measures: 'Does stated confidence map to real error (conformal τ)',
      definition: 'Validates if the model knows when it is wrong, preventing silent failures.',
      tooltip: 'Ensures the system never auto-approves a policy if it is uncertain. By flagging mismatches, it protects against unnoticed coverage exclusions.',
      slm: {
        status: 'MEASURED',
        value: 'High / 0.99 τ',
        subtext: 'High / 0.99 τ. Automatically approves 90% of matching Dec Pages. Safely flags unclear clauses for account manager review.'
      },
      llm: {
        status: 'TARGET',
        value: 'Low / Uncalibrated',
        subtext: 'Uncalibrated. Hallucinates matches on missing benefits without alerting staff, risking severe coverage gaps.'
      }
    },
    {
      id: 'cost',
      name: 'Unit Cost Predictability',
      techSubtitle: 'Fixed hardware vs. per-token billing',
      businessSubtitle: 'Predictable overhead when checking large policy folders.',
      measures: 'Cost per policy checked.',
      definition: 'Tracks unit economics under production scale (invoicing overhead).',
      tooltip: 'High volume months won\'t blow your budget. You pay the same fixed cost whether you check 100 or 100,000 policy packs.',
      slm: {
        status: 'MEASURED',
        value: '$0.00 / Fixed',
        subtext: 'No marginal cost. Unlimited runs on standard flat-rate server infrastructure.'
      },
      llm: {
        status: 'TARGET',
        value: 'Variable scale',
        subtext: 'Variable token costs that scale unpredictably with policy volume.'
      }
    },
    {
      id: 'latency',
      name: 'System Speed & Responsiveness',
      techSubtitle: 'p50 / p95 response time',
      businessSubtitle: 'Speed of verifying policy documents and issuing approvals.',
      measures: 'p50 / p95 response times & batch throughput.',
      definition: 'System speed measured locally versus network round-trips.',
      tooltip: 'Checking a 30-page policy pack manually takes an account manager 20 minutes. The SLM Pod finishes the audit in 850 milliseconds, allowing you to deliver the final policy to your client instantly.',
      slm: {
        status: 'MEASURED',
        value: `${slmLatencyVal}ms (p95)`,
        subtext: 'Sub-second local processing for instant turnaround.'
      },
      llm: {
        status: 'MEASURED',
        value: '24,500ms (p95)',
        subtext: 'API cloud round-trips, network request routing, and large-model token generation delay processing.'
      }
    },
    {
      id: 'locality',
      name: 'Privacy & Client Data Security',
      techSubtitle: 'PII boundary control',
      businessSubtitle: 'Keeping insured clients\' private data secure.',
      measures: 'Client PII / PHI leaving premises.',
      definition: 'Evaluates zero-trust requirements and data privacy bounds.',
      tooltip: 'Keeps client addresses, driver records, and health declarations inside your network, ensuring GDPR/HIPAA compliance.',
      slm: {
        status: 'MEASURED',
        value: 'Zero Egress',
        subtext: 'Zero Egress. Insured names, addresses, asset details, and premium totals never leave your agency\'s secure local hardware.'
      },
      llm: {
        status: 'MEASURED',
        value: 'External Transit',
        subtext: 'External Transit. Client PII from the Dec Page is transmitted to an external third-party API cloud.'
      }
    },
    {
      id: 'drift',
      name: 'Futureproofing & Customization',
      techSubtitle: 'Weight ownership and retraining capabilities',
      businessSubtitle: 'Adapting checking rules to new carrier products.',
      measures: 'Can you detect drift and retrain.',
      definition: 'Assesses weight ownership, self-hosting independence, and model lifetime control.',
      tooltip: 'Allows your agency to modify policy audit guidelines as carriers release new benefits sheets, without depending on external vendors.',
      slm: {
        status: 'TARGET',
        value: 'Full Ownership',
        subtext: 'Complete independence. Own the model weights and adjust them to your exact needs.'
      },
      llm: {
        status: 'TARGET',
        value: 'Vendor Locked',
        subtext: 'Locked in. Provider controls the model lifecycle and can deprecate versions at will.'
      }
    },
    {
      id: 'compliance',
      name: 'Audit Trail & Verification',
      techSubtitle: 'Provenance & signed decision artifacts',
      businessSubtitle: 'Verifiable logs of what was checked and approved.',
      measures: 'Provenance, signed artifacts, audit trail.',
      definition: 'Legal guarantees and security trails on decision points.',
      tooltip: 'Generates signed proof that the Quote and Dec Page matched. This serves as key audit defense if a dispute arises later.',
      slm: {
        status: 'MEASURED',
        value: 'Complete Trail',
        subtext: 'Redacted and signed. Produces verifiable audit trails with automated PII purging.'
      },
      llm: {
        status: 'MEASURED',
        value: 'Limited Trace',
        subtext: 'Limited tracing. Opaque logs that are subject to third-party terms.'
      }
    },
    {
      id: 'robustness',
      name: 'Error Self-Correction',
      techSubtitle: 'Multi-step trajectory recovery',
      businessSubtitle: 'Handling multi-page, multi-document policy comparison folders.',
      measures: 'Tool/action correctness, recovery for multi-step agents.',
      definition: 'Tracks loop completion success rate over structural state machines.',
      tooltip: 'If a discrepancy is detected, the SLM auto-re-scans the full policy pack to locate endorsements that explain the gap, minimizing false alarms.',
      slm: {
        status: 'TARGET',
        value: 'Gated Loop',
        subtext: 'Gated Loop. If a premium mismatch is found, the pod re-scans the endorsement pages to self-correct before alerting staff.'
      },
      llm: {
        status: 'TARGET',
        value: 'Opaque Process',
        subtext: 'Opaque Process. Fails on complex multi-page policy forms without a localized loop to trace its own logic.'
      }
    }
  ]

  // Simulate a live policy check running through the metrics
  const triggerSimulation = () => {
    if (isSimulating) return
    setIsSimulating(true)
    setHasRunAudit(false)
    setActiveSimulationRowIndex(0)
    setSampleSize(prev => prev + 1)
    
    const docIds = ['POL-2026-F982', 'POL-2026-A103', 'POL-2026-E449', 'POL-2026-X883']
    const selectedDoc = docIds[Math.floor(Math.random() * docIds.length)]
    setCurrentCheckingDoc(selectedDoc)

    // Jitter metrics during simulation
    const jitters = setInterval(() => {
      setSlmLatencyVal(Math.floor(820 + Math.random() * 60))
      setSlmAccuracyVal(parseFloat((90.7 + Math.random() * 0.5).toFixed(1)))
    }, 120)

    // Scan through rows sequence
    let currentRow = 0
    const rowTimer = setInterval(() => {
      currentRow++
      if (currentRow < 8) {
        setActiveSimulationRowIndex(currentRow)
      } else {
        clearInterval(rowTimer)
        clearInterval(jitters)
        setActiveSimulationRowIndex(null)
        setIsSimulating(false)
        setHasRunAudit(true)
        setCurrentCheckingDoc('')
        // Set back to baseline
        setSlmLatencyVal(850)
        setSlmAccuracyVal(91.0)
      }
    }, 450)
  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col font-sans select-none antialiased text-base">
      {/* Interactive Background Grid Glow */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b1a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b1a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Header Container */}
      <header className="relative max-w-7xl w-full mx-auto px-6 pt-8 pb-6 border-b border-slate-800/80 z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
            <span className="text-sm font-semibold tracking-wider text-emerald-400 uppercase">FIDEON DEC PAGE AUDITOR</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white mt-1">
            Agent Performance: <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Policy Checking</span> 
          </h1>
          <p className="text-base text-slate-300 mt-1.5 max-w-2xl font-normal">
            Instrumentation layer contrasting private on-prem execution with public API benchmarks.
          </p>
        </div>

        {/* Global Data Integrity Badge */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="bg-slate-900/90 border border-slate-800 px-3.5 py-2 rounded-lg flex flex-col md:items-end text-sm font-mono shadow-md backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-slate-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow" />
              <span>Data Status: <span className="text-emerald-400 font-semibold">Mixed</span> (Live + Target)</span>
            </div>
            <div className="text-slate-300 mt-1">
              <span>Sample Size: <span className="text-slate-100 font-semibold">N={sampleSize.toLocaleString()} runs</span></span>
              <span className="mx-1.5 text-slate-600">|</span>
              <span>As-of: <span className="text-slate-100">June 2026</span></span>
            </div>
          </div>

          {/* Action Row: Simulator Button & Comparison Switch */}
          <div className="flex items-center gap-4 w-full justify-between md:justify-end">
            <button
              onClick={triggerSimulation}
              disabled={isSimulating}
              className={`px-3.5 py-2 rounded-md text-sm font-mono font-medium flex items-center gap-2 border transition-all duration-300 ${
                isSimulating
                  ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-400 cursor-not-allowed'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500 hover:bg-slate-800'
              }`}
            >
              {isSimulating ? (
                <>
                  <svg className="animate-spin h-3.5 w-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>INSPECTING {currentCheckingDoc}...</span>
                </>
              ) : (
                <>
                  <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>RUN LIVE AUDIT SIM</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 px-3.5 py-2 rounded-lg">
              <span className="text-sm text-slate-300 font-medium">External LLM Comparison</span>
              <button
                role="switch"
                aria-checked={showComparison}
                onClick={() => setShowComparison(!showComparison)}
                className={`relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${
                  showComparison ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4.5 w-4.5 transform rounded-full bg-slate-950 shadow-md ring-0 transition-transform duration-300 ease-in-out ${
                    showComparison ? 'translate-x-4.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-8 relative z-10 flex flex-col gap-10">

        {/* 1. BOTTOM LINE EXECUTIVE SUMMARY HERO */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* CARD 1: Financial Health */}
          <div className="glass-panel rounded-xl p-6 transition-all duration-300 hover:border-slate-700/80 shadow-lg flex flex-col justify-between min-h-[220px]">
            <div>
              <span className="text-xs font-mono tracking-widest text-slate-400 uppercase">BUSINESS IMPACT: FINANCIAL HEALTH</span>
              <h3 className="text-base font-bold text-slate-200 mt-1">Cost per 10,000 Policies Checked</h3>
            </div>
            
            <div className="flex items-center justify-between gap-4 mt-6">
              {/* SLM Cost */}
              <div className="flex-1">
                <div className="text-5xl font-extrabold text-emerald-400 font-mono glow-emerald">$0</div>
                <div className="text-sm text-slate-300 mt-1.5 leading-normal">
                  <span className="text-emerald-400 font-semibold">Flat Rate.</span> Included in server infrastructure.
                </div>
              </div>
              
              {/* Vertical line indicator */}
              {showComparison && <div className="w-px h-16 bg-slate-800 shrink-0 self-center" />}

              {/* LLM Cost */}
              <div className={`transition-all duration-500 ease-in-out flex-1 ${
                showComparison ? 'opacity-100 max-w-[50%]' : 'opacity-0 max-w-0 overflow-hidden pointer-events-none'
              }`}>
                <div className="flex items-center gap-1.5 text-5xl font-extrabold text-amber-500 font-mono">$100+<span className="text-sm text-amber-500/70 font-semibold tracking-tighter animate-pulse">▲</span></div>
                <div className="text-sm text-slate-300 mt-1.5 leading-normal">
                  <span className="text-amber-500 font-semibold">Metered.</span> Scales unpredictably with token size.
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: Operational Velocity */}
          <div className="glass-panel rounded-xl p-6 transition-all duration-300 hover:border-slate-700/80 shadow-lg flex flex-col justify-between min-h-[220px]">
            <div>
              <span className="text-xs font-mono tracking-widest text-slate-400 uppercase">BUSINESS IMPACT: VELOCITY</span>
              <h3 className="text-base font-bold text-slate-200 mt-1">Turnaround Time per Policy Pack</h3>
            </div>
            
            <div className="flex items-center justify-between gap-4 mt-6">
              {/* SLM Speed */}
              <div className="flex-1">
                <div className="text-4xl font-extrabold text-emerald-400 font-mono leading-none glow-emerald">≤ 1 Hour</div>
                <div className="text-sm text-slate-300 mt-1.5 leading-normal">
                  <span className="text-emerald-400 font-semibold">Fideon SLM.</span> Safe auto-accepts turn a 4-hour manual audit into under 1 hour.
                </div>
                {/* Visual bar */}
                <div className="mt-3 w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-905">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full w-[25%] shadow-[0_0_8px_#10B981]" />
                </div>
              </div>
              
              {/* Vertical line indicator */}
              {showComparison && <div className="w-px h-16 bg-slate-800 shrink-0 self-center" />}

              {/* Manual Process */}
              <div className={`transition-all duration-500 ease-in-out flex-1 ${
                showComparison ? 'opacity-100 max-w-[50%]' : 'opacity-0 max-w-0 overflow-hidden pointer-events-none'
              }`}>
                <div className="text-4xl font-bold text-slate-300 font-mono leading-none">4 Hours</div>
                <div className="text-sm text-slate-300 mt-1.5 leading-normal">
                  <span className="text-amber-500/80 font-semibold">Manual Process.</span> Traditional page-by-page staff auditing with no LLM or SLM assistance.
                </div>
                {/* Visual bar */}
                <div className="mt-3 w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-905">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-amber-600 rounded-full w-full shadow-[0_0_8px_rgba(245,158,11,0.25)]" />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3: Compliance & Trust */}
          <div className="glass-panel rounded-xl p-6 transition-all duration-300 hover:border-slate-700/80 shadow-lg flex flex-col justify-between min-h-[220px]">
            <div>
              <span className="text-xs font-mono tracking-widest text-slate-400 uppercase">BUSINESS IMPACT: DATA SECURITY</span>
              <h3 className="text-base font-bold text-slate-200 mt-1">Data Leakage Exposure</h3>
            </div>
            
            <div className="flex items-center justify-between gap-4 mt-6">
              {/* SLM Privacy */}
              <div className="flex-1">
                <div className="flex items-center gap-1.5 text-4xl font-extrabold text-emerald-400 font-mono leading-none glow-emerald">
                  <svg className="w-6 h-6 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.746 3.746 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                  </svg>
                  0%
                </div>
                <div className="text-sm text-slate-300 mt-1.5 leading-normal">
                  <span className="text-emerald-400 font-semibold">Sovereign.</span> Files never leave your local server.
                </div>
              </div>
              
              {/* Vertical line indicator */}
              {showComparison && <div className="w-px h-16 bg-slate-800 shrink-0 self-center" />}

              {/* LLM Privacy */}
              <div className={`transition-all duration-500 ease-in-out flex-1 ${
                showComparison ? 'opacity-100 max-w-[50%]' : 'opacity-0 max-w-0 overflow-hidden pointer-events-none'
              }`}>
                <div className="flex items-center gap-1.5 text-4xl font-semibold text-amber-500 font-mono">
                  <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  High Risk
                </div>
                <div className="text-sm text-slate-300 mt-1.5 leading-normal">
                  <span className="text-amber-500 font-semibold">Exposed.</span> PII goes over the web to vendor cloud.
                </div>
              </div>
            </div>
          </div>

        </section>


        {/* 3. COHESIVE COMPARISON GRID Matrix */}
        <section className="flex flex-col">

          {/* Table Matrix Header */}
          <div className="grid grid-cols-12 gap-6 pb-4 border-b border-slate-800/80 text-sm font-mono uppercase tracking-wider text-slate-300">
            <div className="col-span-12 md:col-span-4">Performance Vector</div>
            <div className={`transition-all duration-500 ease-in-out ${showComparison ? 'col-span-12 md:col-span-4' : 'col-span-12 md:col-span-8'}`}>
              Private On-Prem SLM
            </div>
            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${
              showComparison ? 'col-span-12 md:col-span-4 opacity-100' : 'col-span-0 md:col-span-0 w-0 opacity-0 pointer-events-none'
            }`}>
              Public LLM API (Benchmark)
            </div>
          </div>

          {/* 8 Performance Vectors List */}
          <div className="flex flex-col">
            {vectors.map((vector, index) => {
              const isHovered = activeHoverRow === vector.id
              const isSimulatingActive = activeSimulationRowIndex === index

              return (
                <div
                  key={vector.id}
                  onMouseEnter={() => setActiveHoverRow(vector.id)}
                  onMouseLeave={() => setActiveHoverRow(null)}
                  className={`grid grid-cols-12 gap-6 py-9 border-b border-slate-800/50 items-center transition-all duration-300 relative ${
                    isSimulatingActive ? 'bg-emerald-950/15 border-l-2 border-l-emerald-500 pl-2 -ml-2' : ''
                  } ${
                    activeHoverRow && !isHovered ? 'opacity-30 scale-[0.99] filter blur-[0.3px]' : 'opacity-100 scale-100'
                  }`}
                >
                  {/* Simulation Scan Overlay */}
                  {isSimulatingActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent pointer-events-none animate-pulse" />
                  )}

                  {/* COLUMN 1: LAYMAN METRIC DEFINITION & TOOLTIP */}
                  <div className="col-span-12 md:col-span-4 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-slate-400">0{index + 1}</span>
                      
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <h2 className="font-bold text-base tracking-wide text-white">{vector.name}</h2>
                          
                          {/* Tooltip Wrapper */}
                          <div className="relative group/tooltip inline-block ml-1 align-middle z-20">
                            <svg className="w-3.5 h-3.5 text-slate-500 hover:text-emerald-400 transition-colors cursor-help" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 111.083.986l-1.083 1.082V15.75m0-6h.008v.008H12V9.75zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="absolute left-0 bottom-6 w-64 bg-slate-900 border border-slate-800 rounded-lg p-3.5 text-sm text-slate-200 font-sans shadow-xl opacity-0 scale-95 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 group-hover/tooltip:pointer-events-auto transition-all duration-200 transform origin-bottom-left z-30">
                              <div className="font-semibold text-emerald-400 mb-1 text-sm">Why this matters:</div>
                              {vector.tooltip}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-slate-350 font-mono tracking-tight mt-0.5">
                          {vector.techSubtitle}
                        </span>
                      </div>

                      {isSimulatingActive && (
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 animate-pulse border border-emerald-500/30 font-semibold">
                          SCANNING
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-300 font-semibold mt-1 font-sans text-emerald-400/90">{vector.businessSubtitle}</p>
                    <p className="text-slate-300 text-sm mt-2.5 leading-relaxed font-sans">{vector.definition}</p>
                  </div>

                  {/* COLUMN 2: PRIVATE ON-PREM SLM */}
                  <div className={`transition-all duration-500 ease-in-out flex flex-col justify-center ${
                    showComparison ? 'col-span-12 md:col-span-4' : 'col-span-12 md:col-span-8'
                  }`}>
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold tracking-tight text-white font-mono">{vector.slm.value}</span>
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {vector.slm.status}
                        </span>
                        
                        {/* SLM WIN Elegant Badge */}
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-mono font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 glow-emerald uppercase tracking-wider">
                          ★ SLM Win
                        </span>
                      </div>
                      <span className="text-xs text-slate-200 text-right leading-snug font-sans max-w-[65%] font-medium">{vector.slm.subtext}</span>
                    </div>
                    
                    {/* Visual Indicator Container */}
                    <div className="h-12 bg-slate-900/40 border border-slate-800/80 rounded-lg p-2.5 flex items-center justify-center relative overflow-hidden backdrop-blur-sm transition-colors duration-300">
                      {renderSlmVisual(vector.id)}
                    </div>
                  </div>

                  {/* COLUMN 3: PUBLIC LLM API */}
                  <div className={`transition-all duration-500 ease-in-out flex flex-col justify-center overflow-hidden ${
                    showComparison ? 'col-span-12 md:col-span-4 opacity-100' : 'col-span-0 md:col-span-0 w-0 opacity-0 pointer-events-none'
                  }`}>
                    <div className="flex items-center justify-between gap-4 mb-2 shrink-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-semibold tracking-tight text-slate-350 font-mono">{vector.llm.value}</span>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                          vector.llm.status === 'MEASURED' 
                            ? 'bg-slate-800 text-slate-450 border-slate-750' 
                            : 'bg-amber-950/20 text-amber-500/80 border-amber-500/20'
                        }`}>
                          {vector.llm.status}
                        </span>
                      </div>
                      <span className="text-xs text-slate-300 text-right leading-snug font-sans max-w-[65%] font-medium">{vector.llm.subtext}</span>
                    </div>

                    {/* Visual Indicator Container */}
                    <div className="h-12 bg-slate-900/20 border border-slate-800/40 rounded-lg p-2.5 flex items-center justify-center relative overflow-hidden shrink-0">
                      {renderLlmVisual(vector.id)}
                    </div>
                  </div>

                </div>
              )
            })}
          </div>

        </section>

        {/* 4. COMPARATIVE VISUALIZATIONS SECTION */}
        <section className="glass-panel rounded-xl p-6 transition-all duration-300 hover:border-slate-700/80 shadow-lg relative overflow-hidden flex flex-col gap-6">
          <div>
            <span className="text-xs font-mono tracking-widest text-slate-400 uppercase">PERFORMANCE DIAGRAMS</span>
            <h3 className="text-xl font-bold text-white mt-1">Sovereign SLM vs. Public LLM Framework</h3>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
            
            {/* RADAR CHART */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-5 flex flex-col items-center justify-between min-h-[420px] relative">
              <h4 className="text-sm font-bold text-slate-200 text-center tracking-wide mb-4">
                Private SLM vs. Public LLM Across the Comparison Framework
              </h4>
              
              <div className="w-full flex-grow flex items-center justify-center relative">
                <svg viewBox="0 0 360 330" className="w-full max-w-[365px] h-auto overflow-visible select-none font-sans">
                  {/* Concentric octagons (Grid) */}
                  {[2, 4, 6, 8, 10].map((level) => {
                    const points = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                      const angle = -Math.PI / 2 + (i * Math.PI) / 4;
                      const r = level * 10.5; // Scale radius
                      const x = 180 + r * Math.cos(angle);
                      const y = 160 + r * Math.sin(angle);
                      return `${x},${y}`;
                    }).join(' ');
                    
                    return (
                      <g key={level}>
                        <polygon
                          points={points}
                          fill="none"
                          stroke="#1e293b"
                          strokeWidth="1.25"
                          strokeDasharray={level === 10 ? 'none' : '2 2'}
                        />
                        {/* Numeric labels along the diagonal spoke */}
                        <text
                          x={180 + (level * 10.5) * Math.cos(Math.PI / 4) + 5}
                          y={160 + (level * 10.5) * Math.sin(Math.PI / 4) + 2}
                          fill="#475569"
                          fontSize="9.5"
                          fontWeight="bold"
                          className="font-mono"
                        >
                          {level}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Grid spokes */}
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                    const angle = -Math.PI / 2 + (i * Math.PI) / 4;
                    const x = 180 + 105 * Math.cos(angle);
                    const y = 160 + 105 * Math.sin(angle);
                    return (
                      <line
                        key={i}
                        x1="180"
                        y1="160"
                        x2={x}
                        y2={y}
                        stroke="#1e293b"
                        strokeWidth="1.25"
                      />
                    );
                  })}
                  
                  {/* SLM Polygon Area */}
                  <polygon
                    points={(() => {
                      const slmMetrics = [9, 9, 9, 8, 10, 9, 10, 9];
                      return slmMetrics.map((val, i) => {
                        const angle = -Math.PI / 2 + (i * Math.PI) / 4;
                        const r = val * 10.5;
                        const x = 180 + r * Math.cos(angle);
                        const y = 160 + r * Math.sin(angle);
                        return `${x},${y}`;
                      }).join(' ');
                    })()}
                    fill="#115E59"
                    fillOpacity="0.22"
                    stroke="#115E59"
                    strokeWidth="2.5"
                    className="glow-emerald transition-all duration-500"
                  />
                  
                  {/* LLM Polygon Area */}
                  <polygon
                    points={(() => {
                      const llmMetrics = [7, 5, 4, 8, 2, 3, 3, 4];
                      return llmMetrics.map((val, i) => {
                        const angle = -Math.PI / 2 + (i * Math.PI) / 4;
                        const r = val * 10.5;
                        const x = 180 + r * Math.cos(angle);
                        const y = 160 + r * Math.sin(angle);
                        return `${x},${y}`;
                      }).join(' ');
                    })()}
                    fill="#B45309"
                    fillOpacity="0.25"
                    stroke="#B45309"
                    strokeWidth="2"
                    className="glow-amber transition-all duration-500"
                  />
                  
                  {/* Outer vertex label text */}
                  {[
                    { text: 'Domain accuracy', anchor: 'middle', dy: -12, dx: 0 },
                    { text: 'Calibrated confidence', anchor: 'start', dy: -6, dx: 6 },
                    { text: 'Low cost per unit', anchor: 'start', dy: 4, dx: 8 },
                    { text: 'Latency / throughput', anchor: 'start', dy: 14, dx: 4 },
                    { text: 'Data locality', anchor: 'middle', dy: 18, dx: 0 },
                    { text: 'Drift / ownership', anchor: 'end', dy: 14, dx: -4 },
                    { text: 'Audit / compliance', anchor: 'end', dy: 4, dx: -8 },
                    { text: 'Agentic robustness', anchor: 'end', dy: -6, dx: -6 }
                  ].map((label, i) => {
                    const angle = -Math.PI / 2 + (i * Math.PI) / 4;
                    const r = 110; // offset radius
                    const x = 180 + r * Math.cos(angle) + label.dx;
                    const y = 160 + r * Math.sin(angle) + label.dy;
                    return (
                      <text
                        key={i}
                        x={x}
                        y={y}
                        fill="#94a3b8"
                        fontSize="10"
                        fontWeight="semibold"
                        textAnchor={label.anchor as "middle" | "start" | "end"}
                        className="tracking-tight"
                      >
                        {label.text}
                      </text>
                    );
                  })}
                </svg>
                
                {/* Embedded Legend inside the chart frame */}
                <div className="absolute top-2 right-2 bg-slate-950/80 border border-slate-800/80 px-2.5 py-1.5 rounded flex flex-col gap-1 text-[11px] font-mono shadow-md">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#115E59] inline-block border-t border-[#115E59]" style={{ borderWidth: '2px' }} />
                    <span className="text-slate-200">Private SLM</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#B45309] inline-block border-t border-[#B45309]" style={{ borderWidth: '2px' }} />
                    <span className="text-slate-200">Public LLM</span>
                  </div>
                </div>
              </div>
              
              <p className="text-xs text-slate-400 italic text-center leading-normal mt-2 px-4 border-t border-slate-800/50 pt-2.5">
                Figure 1. The eight-dimension framework at a glance (illustrative). The private SLM dominates on everything except a narrow latency tie.
              </p>
            </div>
            
            {/* BAR CHART */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-5 flex flex-col items-center justify-between min-h-[420px] relative">
              <h4 className="text-sm font-bold text-slate-200 text-center tracking-wide mb-4">
                Domain Accuracy per Agent: Private SLM vs. Public LLM
              </h4>
              <div className="w-full flex-grow flex items-center justify-center">
                <svg viewBox="0 0 450 220" className="w-full max-w-[440px] h-auto overflow-visible select-none font-sans">
                  {/* Grid Lines */}
                  {[0, 20, 40, 60, 80, 100].map((gridVal) => {
                    const y = 180 - (gridVal * 1.5);
                    return (
                      <g key={gridVal}>
                        <line
                          x1="80"
                          y1={y}
                          x2="445"
                          y2={y}
                          stroke="#1e293b"
                          strokeWidth="1"
                        />
                        <text
                          x="70"
                          y={y + 3.5}
                          fill="#64748b"
                          fontSize="9.5"
                          textAnchor="end"
                          className="font-mono"
                        >
                          {gridVal}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Y-Axis Label */}
                  <text
                    x="20"
                    y="100"
                    fill="#94a3b8"
                    fontSize="9.5"
                    fontWeight="semibold"
                    textAnchor="middle"
                    transform="rotate(-90 20 100)"
                  >
                    Domain accuracy % (target / representative)
                  </text>
                  
                  {/* Bars for 5 tasks */}
                  {[
                    { name: 'ACORD', sub: 'Extraction', slm: 95, llm: 84, x: 85 },
                    { name: 'Loss-Run', sub: 'Extraction', slm: 92, llm: 74, x: 160 },
                    { name: 'Doc', sub: 'Retrieval', slm: 90, llm: 70, x: 235 },
                    { name: 'Policy', sub: 'Checking', slm: 91, llm: 76, x: 310 },
                    { name: 'Quote', sub: 'Generation', slm: 90, llm: 73, x: 385 }
                  ].map((bar, idx) => {
                    const slmHeight = bar.slm * 1.5;
                    const llmHeight = bar.llm * 1.5;
                    
                    const slmY = 180 - slmHeight;
                    const llmY = 180 - llmHeight;
                    
                    return (
                      <g key={idx}>
                        {/* SLM Bar */}
                        <rect
                          x={bar.x + 10}
                          y={slmY}
                          width="24"
                          height={slmHeight}
                          fill="#115E59"
                          rx="1.5"
                          className="glow-emerald transition-all duration-300 hover:fill-emerald-600"
                        />
                        {/* SLM Value Text */}
                        <text
                          x={bar.x + 22}
                          y={slmY - 4}
                          fill="#10B981"
                          fontSize="9.5"
                          fontWeight="bold"
                          textAnchor="middle"
                          className="font-mono"
                        >
                          {bar.slm}
                        </text>
                        
                        {/* LLM Bar */}
                        <rect
                          x={bar.x + 36}
                          y={llmY}
                          width="24"
                          height={llmHeight}
                          fill="#B45309"
                          rx="1.5"
                          className="glow-amber transition-all duration-300 hover:fill-amber-600"
                        />
                        {/* LLM Value Text */}
                        <text
                          x={bar.x + 48}
                          y={llmY - 4}
                          fill="#F59E0B"
                          fontSize="9.5"
                          fontWeight="bold"
                          textAnchor="middle"
                          className="font-mono"
                        >
                          {bar.llm}
                        </text>
                        
                        {/* X-Axis labels */}
                        <text
                          x={bar.x + 35}
                          y="194"
                          fill="#cbd5e1"
                          fontSize="9.5"
                          fontWeight="semibold"
                          textAnchor="middle"
                        >
                          {bar.name}
                        </text>
                        <text
                          x={bar.x + 35}
                          y="205"
                          fill="#cbd5e1"
                          fontSize="9.5"
                          fontWeight="semibold"
                          textAnchor="middle"
                        >
                          {bar.sub}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Axis line */}
                  <line
                    x1="80"
                    y1="180"
                    x2="445"
                    y2="180"
                    stroke="#334155"
                    strokeWidth="1.25"
                  />
 
                  {/* Legend inside SVG at top-left */}
                  <g transform="translate(80, 12)">
                    {/* Private SLM Legend */}
                    <rect x="0" y="0" width="10" height="6" fill="#115E59" rx="1" />
                    <text x="14" y="6.5" fill="#cbd5e1" fontSize="9" fontWeight="semibold">Private SLM (tuned, on-prem)</text>
                    
                    {/* Public LLM Legend */}
                    <rect x="145" y="0" width="10" height="6" fill="#B45309" rx="1" />
                    <text x="159" y="6.5" fill="#cbd5e1" fontSize="9" fontWeight="semibold">Public LLM (prompted API)</text>
                  </g>
                </svg>
              </div>
              
              <p className="text-xs text-slate-400 italic text-center leading-normal mt-2 px-4 border-t border-slate-800/50 pt-2.5">
                Figure 2. Headline domain accuracy per agent (illustrative targets). Bars are the tuned private SLM; the lower set is the prompted public LLM baseline.
              </p>
            </div>
            
          </div>
        </section>

      </main>

      {/* Summary Bottom Banner */}
      <footer className="relative mt-auto border-t border-slate-800/85 bg-slate-950/65 py-8 px-6 z-10">
        <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg shadow-inner shrink-0 glow-emerald">
              <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-mono tracking-wide text-slate-300">SLM OVERALL ADVANTAGE: POLICY CHECKING</h3>
              <p className="text-white font-bold text-xl leading-tight mt-1">
                91.0% Accuracy & Sovereign Local Audits with Flat Cost Predictability.
              </p>
            </div>
          </div>

          {/* Key outperforming anchors side-by-side */}
          <div className="flex items-center gap-6 bg-slate-900/90 border border-slate-850 px-6 py-3 rounded-lg shadow-lg font-mono">
            <div className="flex flex-col">
              <span className="text-xs text-slate-400 tracking-wider">DOMAIN ACCURACY</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-emerald-400 font-extrabold text-xl">&gt;&gt;&gt;</span>
                <span className="text-emerald-400 font-extrabold text-2xl">{slmAccuracyVal}%</span>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/20">SLM</span>
              </div>
            </div>

            <div className="w-px h-8 bg-slate-800" />

            <div className="flex flex-col">
              <span className="text-xs text-slate-400 tracking-wider">P95 SPEED LATENCY</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-emerald-400 font-extrabold text-xl">&gt;&gt;&gt;</span>
                <span className="text-emerald-400 font-extrabold text-2xl">{slmLatencyVal}ms</span>
                <span className="text-slate-400 text-sm font-light">vs 24,500ms</span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl w-full mx-auto mt-6 pt-4 border-t border-slate-900/80 flex flex-col md:flex-row justify-between text-xs text-slate-400 font-mono">
          <p>© {new Date().getFullYear()} Fideon Instrumentation Layer. All rights reserved.</p>
          <p className="mt-1 md:mt-0 flex gap-4">
            <span>[MEASURED] - Live system data</span>
            <span>[TARGET] - Projected model benchmark</span>
          </p>
        </div>
      </footer>
    </div>
  )

  // RENDER PRIVATE SLM VISUALS
  function renderSlmVisual(id: string) {
    switch (id) {
      case 'accuracy':
        return (
          <div className="w-full flex flex-col justify-center">
            <div className="flex items-center justify-between text-xs font-mono text-emerald-400/90 mb-1">
              <span>ACCURACY LEVEL</span>
              <span>{slmAccuracyVal}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300 shadow-[0_0_8px_#10B981]" 
                style={{ width: `${slmAccuracyVal}%` }}
              />
            </div>
          </div>
        )
      case 'confidence':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible">
            <defs>
              <linearGradient id="slm-conf-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Narrow, high bell curve at center X=100 */}
            <path d="M 20 35 C 75 35, 90 4, 100 4 C 110 4, 125 35, 180 35" fill="none" stroke="#10B981" strokeWidth="2.5" />
            <path d="M 20 35 C 75 35, 90 4, 100 4 C 110 4, 125 35, 180 35 Z" fill="url(#slm-conf-grad)" />
            <line x1="100" y1="4" x2="100" y2="35" stroke="#10B981" strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />
            <circle cx="100" cy="4" r="3" fill="#10B981" className="glow-emerald" />
          </svg>
        )
      case 'cost':
        return (
          <div className="w-full flex items-center justify-between px-2">
            <div className="flex flex-col">
              <span className="text-xs font-mono text-slate-400">OPERATIONAL MARGIN</span>
              <span className="text-sm font-mono font-bold text-emerald-400">100% UNLIMITED RUNS</span>
            </div>
            <svg viewBox="0 0 100 30" className="w-24 h-6 overflow-visible">
              <line x1="10" y1="15" x2="90" y2="15" stroke="#10B981" strokeWidth="2.5" />
              <circle cx="50" cy="15" r="3.5" fill="#10B981" className="animate-pulse" />
            </svg>
          </div>
        )
      case 'latency':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible">
            {/* Low flat fast sparkline */}
            <path 
              id="slm-latency-path" 
              d="M 10 32 L 30 30 L 50 33 L 70 29 L 90 31 L 110 28 L 130 32 L 150 30 L 170 33 L 190 31" 
              fill="none" 
              stroke="#10B981" 
              strokeWidth="2" 
            />
            <circle r="3" fill="#10B981" className="glow-emerald">
              <animateMotion dur="1.2s" repeatCount="indefinite">
                <mpath href="#slm-latency-path" />
              </animateMotion>
            </circle>
          </svg>
        )
      case 'locality':
        return (
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-emerald-400 glow-emerald" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="11" width="14" height="10" rx="2" ry="2" />
              <path d="M12 15v3" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <span className="text-sm font-mono text-emerald-400 tracking-wider font-semibold">SOVEREIGN TRUST BOUNDARY</span>
          </div>
        )
      case 'drift':
        return (
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-emerald-400 animate-spin glow-emerald" style={{ animationDuration: '7s' }} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l.73-2.73" />
            </svg>
            <span className="text-sm font-mono text-emerald-400 tracking-wider font-semibold">SELF-HEALING WEIGHT LOOP</span>
          </div>
        )
      case 'compliance':
        return (
          <div className="flex justify-around items-center w-full gap-2 px-1">
            <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 font-semibold bg-emerald-950/20 px-2 py-1 rounded border border-emerald-500/20">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              PROVENANCE
            </div>
            <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 font-semibold bg-emerald-950/20 px-2 py-1 rounded border border-emerald-500/20">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              SEALED LOGS
            </div>
            <div className="flex items-center gap-1 text-xs font-mono text-emerald-400 font-semibold bg-emerald-950/20 px-2 py-1 rounded border border-emerald-500/20">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              REDACTED
            </div>
          </div>
        )
      case 'robustness':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible">
            <defs>
              <marker id="arrow-slm" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10B981" />
              </marker>
            </defs>
            {/* Connected nodes */}
            <circle cx="30" cy="20" r="4.5" fill="#10B981" className="animate-pulse" />
            <circle cx="100" cy="20" r="4.5" fill="#10B981" />
            <circle cx="170" cy="20" r="4.5" fill="#10B981" />
            
            <path d="M 35 20 L 95 20" stroke="#10B981" strokeWidth="1.75" markerEnd="url(#arrow-slm)" />
            <path d="M 105 20 L 165 20" stroke="#10B981" strokeWidth="1.75" markerEnd="url(#arrow-slm)" />
            {/* Return loop path */}
            <path d="M 170 15 C 130 0, 70 0, 30 15" fill="none" stroke="#10B981" strokeWidth="1" strokeDasharray="3 3" markerEnd="url(#arrow-slm)" />
            
            <text x="30" y="34" fill="#10B981" fontSize="9" fontWeight="bold" textAnchor="middle">Input</text>
            <text x="100" y="34" fill="#10B981" fontSize="9" fontWeight="bold" textAnchor="middle">Gated Verification</text>
            <text x="170" y="34" fill="#10B981" fontSize="9" fontWeight="bold" textAnchor="middle">Replay</text>
          </svg>
        )
      default:
        return null
    }
  }

  // RENDER PUBLIC LLM VISUALS
  function renderLlmVisual(id: string) {
    switch (id) {
      case 'accuracy':
        return (
          <div className="w-full flex flex-col justify-center opacity-60">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
              <span>ACCURACY LEVEL</span>
              <span>76.0%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
              <div 
                className="h-full bg-gradient-to-r from-slate-600 to-slate-700 rounded-full" 
                style={{ width: '76.0%' }}
              />
            </div>
          </div>
        )
      case 'confidence':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible opacity-50">
            <defs>
              <linearGradient id="llm-conf-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#64748B" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#64748B" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Flat, wide probability wave */}
            <path d="M 15 32 C 60 28, 70 20, 100 20 C 130 20, 140 28, 185 32" fill="none" stroke="#64748B" strokeWidth="1.5" />
            <path d="M 15 32 C 60 28, 70 20, 100 20 C 130 20, 140 28, 185 32 Z" fill="url(#llm-conf-grad)" />
            <circle cx="100" cy="20" r="3.5" fill="#64748B" />
          </svg>
        )
      case 'cost':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible opacity-60">
            {/* Scaling bars */}
            <rect x="15" y="32" width="12" height="3" fill="#64748B" rx="1" />
            <rect x="35" y="27" width="12" height="8" fill="#64748B" rx="1" />
            <rect x="55" y="20" width="12" height="15" fill="#64748B" rx="1" />
            <rect x="75" y="15" width="12" height="20" fill="#f59e0b" rx="1" />
            <rect x="95" y="8" width="12" height="27" fill="#f59e0b" rx="1" />
            <rect x="115" y="2" width="12" height="33" fill="#ef4444" rx="1" />
            <rect x="135" y="-3" width="12" height="38" fill="#ef4444" rx="1" className="animate-pulse" />
            <path d="M 15 35 L 140 0" fill="none" stroke="#64748B" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
        )
      case 'latency':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible opacity-55">
            {/* Erratic high peaks */}
            <path 
              id="llm-latency-path"
              d="M 10 32 L 30 10 L 50 35 L 70 5 L 90 30 L 110 8 L 130 34 L 150 12 L 170 33 L 190 15" 
              fill="none" 
              stroke="#f59e0b" 
              strokeWidth="1.5" 
            />
            <circle r="3" fill="#f59e0b" className="glow-amber">
              <animateMotion dur="2.2s" repeatCount="indefinite">
                <mpath href="#llm-latency-path" />
              </animateMotion>
            </circle>
          </svg>
        )
      case 'locality':
        return (
          <div className="flex items-center gap-3 opacity-60">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-amber-500 glow-amber" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 10.286A6.5 6.5 0 0 0 7.741 6.928a6 6 0 0 0-2.083 11.536M12 13v8M12 13l-3 3M12 13l3-3" strokeDasharray="2 2" />
              <path d="M17 18h2a3 3 0 0 0 0-6h-.025" />
            </svg>
            <span className="text-sm font-mono text-slate-350">EXTERNAL API CLOUD HOPS</span>
          </div>
        )
      case 'drift':
        return (
          <div className="flex items-center gap-3 opacity-60">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
            </svg>
            <span className="text-sm font-mono text-slate-400">PROPRIETARY BLACK BOX WEIGHTS</span>
          </div>
        )
      case 'compliance':
        return (
          <div className="flex flex-col gap-1 text-xs font-mono text-slate-450 px-2 py-0.5 justify-center w-full">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-650" />
              NO CLIENT AUDITABILITY
            </div>
            <div className="flex items-center gap-1.5 text-amber-500/80">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              API PIPELINE CACHING ACTIVE
            </div>
          </div>
        )
      case 'robustness':
        return (
          <svg viewBox="0 0 200 40" className="w-full h-8 overflow-visible opacity-45">
            <defs>
              <radialGradient id="blur-glow-2" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#64748B" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#64748B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="100" cy="20" r="22" fill="url(#blur-glow-2)" />
            {/* Random messy overlapping nodes */}
            <circle cx="85" cy="15" r="3" fill="#64748B" />
            <circle cx="95" cy="25" r="3" fill="#64748B" />
            <circle cx="110" cy="13" r="2.5" fill="#64748B" />
            <circle cx="115" cy="27" r="3.5" fill="#64748B" />
            <circle cx="75" cy="22" r="2.5" fill="#64748B" />
            
            <line x1="85" y1="15" x2="95" y2="25" stroke="#64748B" strokeWidth="0.75" />
            <line x1="95" y1="25" x2="115" y2="27" stroke="#64748B" strokeWidth="0.75" />
            <line x1="110" y1="13" x2="115" y2="27" stroke="#64748B" strokeWidth="0.75" />
            <line x1="75" y1="22" x2="85" y2="15" stroke="#64748B" strokeWidth="0.75" />
            
            {/* Outgoing disconnected path */}
            <path d="M 115 27 C 135 30, 150 15, 140 8" fill="none" stroke="#f59e0b" strokeWidth="0.75" strokeDasharray="2 2" />
            <text x="100" y="35" fill="#64748B" fontSize="8.5" textAnchor="middle">Opaque API State</text>
          </svg>
        )
      default:
        return null
    }
  }
}
