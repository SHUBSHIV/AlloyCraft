// test123
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogOut, Upload, X, Plus, ChevronDown, ChevronRight, LayoutDashboard, FlaskConical, BarChart2, FileText, Settings, HelpCircle, Calculator, CheckCircle2, AlertCircle, Coins, Scale, Percent, ShieldCheck } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { authService } from '@/lib/auth-service'
import Papa from "papaparse"
import Footer from '@/components/footer'
import { parseAlloyCSV, ParsedMaterial } from '@/lib/csv-parser'
import { solveLP, LPConstraint } from '@/lib/simplex'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as ChartTooltip } from 'recharts'

interface UserProfile {
  id: string
  email: string
  full_name: string
  company: string
  plan: string
  created_at: string
}

interface MetalAssumption {
  id: string
  elementName: string
  constraintType: 'min' | 'max' | 'exact'
  metalPercentage: number | ''
}

interface RecoveryAssumption {
  id: string
  elementName: string
  recoveryPercentage: number | ''
  slagPercentage: number | ''
  fumesPercentage: number | ''
}

const COLORS = ['#F97316', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#14B8A6', '#64748B']

const sidebarExtras = [
  { key: 'dashboard', label: 'Dashboard',   Icon: LayoutDashboard },
  { key: 'analytics', label: 'Analytics',   Icon: BarChart2 },
  { key: 'reports',   label: 'Reports',     Icon: FileText },
  { key: 'settings',  label: 'Settings',    Icon: Settings },
  { key: 'help',      label: 'Help & Docs', Icon: HelpCircle },
]

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // CSV
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<ParsedMaterial[]>([])
  const [availableElements, setAvailableElements] = useState<string[]>([])
  const [targetAlloyWeight, setTargetAlloyWeight] = useState<number | ''>(100)
  const [csvInputKey, setCsvInputKey] = useState(0)

  // Assumptions
  const [metalAssumptions, setMetalAssumptions] = useState<MetalAssumption[]>([
    { id: '1', elementName: '', constraintType: 'min', metalPercentage: 0 }
  ])
  const [recoveryAssumptions, setRecoveryAssumptions] = useState<RecoveryAssumption[]>([])

  // Optimizer
  const [isLoadingOptimize, setIsLoadingOptimize] = useState(false)
  const [optimizeError, setOptimizeError] = useState<string | null>(null)
  const [optimizationResult, setOptimizationResult] = useState<any | null>(null)
  const [parserDiagnostics, setParserDiagnostics] = useState<{
    headers: string[]
    nameCol: string
    moistCol: string
    rateCol: string
    warnings: string[]
  } | null>(null)

  // Sidebar
  const [alloyCraftOpen, setAlloyCraftOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('alloycraft')
  const [activeSub, setActiveSub] = useState<string | null>(null)

  const resetFormData = () => {
    setCsvFile(null)
    setCsvData([])
    setAvailableElements([])
    setParserDiagnostics(null)
    setTargetAlloyWeight(100)
    setMetalAssumptions([{ id: '1', elementName: '', constraintType: 'min', metalPercentage: 0 }])
    setRecoveryAssumptions([])
    setOptimizationResult(null)
    setOptimizeError(null)
    setCsvInputKey(prev => prev + 1)
  }

  useEffect(() => {
    const checkAuthAndFetchUser = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError || !session?.user) {
          router.push('/')
          return
        }
        setUser(session.user)
        const result = await authService.getUserProfile(session.user.id)
        if (result.success && result.profile) {
          setUser(result.profile)
        } else {
          setError(result.error || 'Failed to load profile')
        }
      } catch (err) {
        setError('An error occurred')
      } finally {
        setLoading(false)
      }
    }
    checkAuthAndFetchUser()
  }, [router])

  const handleLogout = async () => {
    try {
      const result = await authService.logout()
      if (result.success) {
        router.push('/')
      } else {
        setError(result.error || 'Logout failed')
      }
    } catch (err) {
      setError('Failed to logout')
    }
  }

  const getMaterialElementValue = (material: ParsedMaterial, target: string): number => {
    const targetLower = target.toLowerCase()
    for (const key of Object.keys(material.composition)) {
      if (key.toLowerCase() === targetLower) return material.composition[key]
    }
    if (targetLower === 'si') {
      const sio2 = Object.keys(material.composition).find(k => k.toLowerCase() === 'sio2')
      if (sio2) return material.composition[sio2] * 0.4674
    }
    if (targetLower === 'c') {
      const fc = Object.keys(material.composition).find(k => k.toLowerCase() === 'fc' || k.toLowerCase() === 'f.c')
      if (fc) return material.composition[fc]
    }
    if (targetLower === 'fe') {
      const fe2o3 = Object.keys(material.composition).find(k => k.toLowerCase() === 'fe2o3')
      if (fe2o3) return material.composition[fe2o3] * 0.6994
    }
    if (targetLower === 'mn') {
      const mno = Object.keys(material.composition).find(k => k.toLowerCase() === 'mno')
      if (mno) return material.composition[mno] * 0.7745
    }
    if (targetLower === 'p') {
      const p2o5 = Object.keys(material.composition).find(k => k.toLowerCase() === 'p2o5')
      if (p2o5) return material.composition[p2o5] * 0.4364
    }
    return 0
  }

  const getAvailableElements = (csvElements: string[]): string[] => {
    const elementsSet = new Set<string>()
    csvElements.forEach(el => {
      elementsSet.add(el)
      const lower = el.toLowerCase()
      if (lower === 'sio2') elementsSet.add('Si')
      if (lower === 'fc' || lower === 'f.c') elementsSet.add('C')
    })
    const hasCaO = csvElements.some(el => el.toLowerCase() === 'cao')
    const hasMgO = csvElements.some(el => el.toLowerCase() === 'mgo')
    const hasSiO2 = csvElements.some(el => el.toLowerCase() === 'sio2')
    if (hasCaO && hasMgO && hasSiO2) elementsSet.add('BO')
    return Array.from(elementsSet)
  }

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvFile(file)
    setOptimizationResult(null)

    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = parseAlloyCSV(results.data as any[][])
        setCsvData(parsed.materials)
        setParserDiagnostics({
          headers: parsed.headers,
          nameCol: parsed.nameCol,
          moistCol: parsed.moistCol,
          rateCol: parsed.rateCol,
          warnings: parsed.warnings
        })
        const inferred = getAvailableElements(parsed.elements)
        setAvailableElements(inferred)

        const recoveryDefaults: RecoveryAssumption[] = parsed.elements.map((el, idx) => {
          const elLower = el.toLowerCase()
          let rec = 0, slag = 100, fume = 0
          if (elLower === 'mn') { rec = 75; slag = 20; fume = 5 }
          else if (elLower === 'fe') { rec = 95; slag = 4; fume = 1 }
          else if (elLower === 'sio2') { rec = 45; slag = 50; fume = 5 }
          else if (elLower === 'p' || elLower === 'p2o5') { rec = 80; slag = 20; fume = 0 }
          else if (elLower === 's' || elLower === 'so3') { rec = 15; slag = 80; fume = 5 }
          else if (elLower === 'fc' || elLower === 'f.c' || elLower === 'c') { rec = 90; slag = 10; fume = 0 }
          return { id: String(idx + 1), elementName: el, recoveryPercentage: rec, slagPercentage: slag, fumesPercentage: fume }
        })
        setRecoveryAssumptions(recoveryDefaults)
        setMetalAssumptions([{ id: '1', elementName: '', constraintType: 'min', metalPercentage: 0 }])
      },
      error: (err) => setError("Error parsing CSV: " + err.message),
    })
  }

  const handleClearCsv = () => {
    setCsvFile(null)
    setCsvData([])
    setParserDiagnostics(null)
    setAvailableElements([])
    setRecoveryAssumptions([])
    setMetalAssumptions([{ id: '1', elementName: '', constraintType: 'min', metalPercentage: 0 }])
    setOptimizationResult(null)
    setCsvInputKey(prev => prev + 1)
  }

  const handleAddMetalAssumption = () => {
    setMetalAssumptions([...metalAssumptions, { id: Date.now().toString(), elementName: '', constraintType: 'min', metalPercentage: 0 }])
  }
  const handleRemoveMetalAssumption = (id: string) => {
    setMetalAssumptions(metalAssumptions.filter(item => item.id !== id))
  }
  const handleMetalAssumptionChange = (id: string, field: keyof MetalAssumption, value: any) => {
    setMetalAssumptions(metalAssumptions.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  const handleAddRecoveryAssumption = () => {
    setRecoveryAssumptions([...recoveryAssumptions, { id: Date.now().toString(), elementName: '', recoveryPercentage: 0, slagPercentage: 100, fumesPercentage: 0 }])
  }
  const handleRemoveRecoveryAssumption = (id: string) => {
    setRecoveryAssumptions(recoveryAssumptions.filter(item => item.id !== id))
  }
  const handleRecoveryAssumptionChange = (id: string, field: keyof RecoveryAssumption, value: any) => {
    setRecoveryAssumptions(recoveryAssumptions.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  const checkConstraintMet = (val: number, type: 'min' | 'max' | 'exact', target: number): boolean => {
    const tolerance = 1e-4
    if (type === 'min') return val >= target - tolerance
    if (type === 'max') return val <= target + tolerance
    if (type === 'exact') return Math.abs(val - target) <= tolerance
    return true
  }

  const getSlagRec = (rAss: RecoveryAssumption | undefined) => {
    if (!rAss) return 1
    const pct = rAss.slagPercentage === '' ? 0 : rAss.slagPercentage
    return (pct as number) / 100
  }

  const runOptimizer = () => {
    setOptimizeError(null)
    setIsLoadingOptimize(true)
    setOptimizationResult(null)

    try {
      if (csvData.length === 0) { setOptimizeError("Please upload a CSV file first."); setIsLoadingOptimize(false); return }
      if (targetAlloyWeight === '' || targetAlloyWeight <= 0) { setOptimizeError("Please enter a valid target alloy weight."); setIsLoadingOptimize(false); return }

      const alloyWeightVal = targetAlloyWeight as number
      const n = csvData.length
      const c = csvData.map(m => m.rate)
      const lpConstraints: LPConstraint[] = []

      const alloyRecoveryCoeffs = new Array(n).fill(0)
      for (let i = 0; i < n; i++) {
        const material = csvData[i]
        const dryFraction = 1 - material.moisture / 100
        let sumRecovery = 0
        recoveryAssumptions.forEach(rec => {
          if (!rec.elementName) return
          const compVal = getMaterialElementValue(material, rec.elementName)
          const recPct = rec.recoveryPercentage === '' ? 0 : rec.recoveryPercentage as number
          sumRecovery += dryFraction * (compVal / 100) * (recPct / 100)
        })
        alloyRecoveryCoeffs[i] = sumRecovery
      }

      lpConstraints.push({ coefficients: alloyRecoveryCoeffs, relation: 'eq', rhs: alloyWeightVal })

      metalAssumptions.forEach(ma => {
        if (!ma.elementName) return
        const metalPct = ma.metalPercentage === '' ? 0 : ma.metalPercentage as number
        const targetWeight = alloyWeightVal * (metalPct / 100)
        const coeffs = new Array(n).fill(0)
        const relation = ma.constraintType === 'min' ? 'ge' : ma.constraintType === 'max' ? 'le' : 'eq'

        if (ma.elementName === 'BO') {
          for (let i = 0; i < n; i++) {
            const material = csvData[i]
            const dryFraction = 1 - material.moisture / 100
            const caoPct = getMaterialElementValue(material, 'CaO')
            const mgoPct = getMaterialElementValue(material, 'MgO')
            const sio2Pct = getMaterialElementValue(material, 'SiO2')
            const caoRec = getSlagRec(recoveryAssumptions.find(r => r.elementName.toLowerCase() === 'cao'))
            const mgoRec = getSlagRec(recoveryAssumptions.find(r => r.elementName.toLowerCase() === 'mgo'))
            const sio2Rec = getSlagRec(recoveryAssumptions.find(r => r.elementName.toLowerCase() === 'sio2'))
            coeffs[i] = dryFraction * (1 / 100) * (caoPct * caoRec + mgoPct * mgoRec - metalPct * sio2Pct * sio2Rec)
          }
          lpConstraints.push({ coefficients: coeffs, relation, rhs: 0 })
        } else {
          const recAss = recoveryAssumptions.find(r => r.elementName.toLowerCase() === ma.elementName.toLowerCase())
          const recPct = recAss ? (recAss.recoveryPercentage === '' ? 0 : recAss.recoveryPercentage as number) : 100
          for (let i = 0; i < n; i++) {
            const material = csvData[i]
            const dryFraction = 1 - material.moisture / 100
            const compVal = getMaterialElementValue(material, ma.elementName)
            coeffs[i] = dryFraction * (compVal / 100) * (recPct / 100)
          }
          lpConstraints.push({ coefficients: coeffs, relation, rhs: targetWeight })
        }
      })

      const solution = solveLP(c, lpConstraints)

      if (solution.feasible && solution.status === 'Optimal') {
        const recipe: any[] = []
        let totalCost = 0, totalWetWeight = 0, totalDryWeight = 0

        for (let i = 0; i < n; i++) {
          const wetWeight = solution.vars[i]
          if (wetWeight > 1e-4) {
            const material = csvData[i]
            const dryWeight = wetWeight * (1 - material.moisture / 100)
            const cost = wetWeight * material.rate
            totalCost += cost; totalWetWeight += wetWeight; totalDryWeight += dryWeight
            recipe.push({ name: material.name, wetWeight, dryWeight, rate: material.rate, cost, moisture: material.moisture })
          }
        }
        recipe.forEach(item => { item.percentage = totalWetWeight > 0 ? (item.wetWeight / totalWetWeight) * 100 : 0 })

        const actualComposition: any[] = []
        availableElements.forEach(el => {
          if (el === 'BO') {
            let totalCaO = 0, totalMgO = 0, totalSiO2 = 0
            for (let i = 0; i < n; i++) {
              const wetWeight = solution.vars[i]
              const material = csvData[i]
              const dryFraction = 1 - material.moisture / 100
              const caoPct = getMaterialElementValue(material, 'CaO')
              const mgoPct = getMaterialElementValue(material, 'MgO')
              const sio2Pct = getMaterialElementValue(material, 'SiO2')
              const caoRec = getSlagRec(recoveryAssumptions.find(r => r.elementName.toLowerCase() === 'cao'))
              const mgoRec = getSlagRec(recoveryAssumptions.find(r => r.elementName.toLowerCase() === 'mgo'))
              const sio2Rec = getSlagRec(recoveryAssumptions.find(r => r.elementName.toLowerCase() === 'sio2'))
              totalCaO += wetWeight * dryFraction * (caoPct / 100) * caoRec
              totalMgO += wetWeight * dryFraction * (mgoPct / 100) * mgoRec
              totalSiO2 += wetWeight * dryFraction * (sio2Pct / 100) * sio2Rec
            }
            const achievedBasicity = totalSiO2 > 0 ? (totalCaO + totalMgO) / totalSiO2 : 0
            const ma = metalAssumptions.find(a => a.elementName === 'BO')
            const metalPct = ma ? (ma.metalPercentage === '' ? 0 : ma.metalPercentage as number) : 0
            actualComposition.push({
              elementName: 'BO (Basicity)',
              target: ma ? `${ma.constraintType === 'min' ? '≥' : ma.constraintType === 'max' ? '≤' : '='} ${metalPct.toFixed(2)}` : 'N/A',
              achieved: achievedBasicity,
              status: ma ? checkConstraintMet(achievedBasicity, ma.constraintType, metalPct) : true,
              unit: ''
            })
          } else {
            let actualWeight = 0
            const recAss = recoveryAssumptions.find(r => r.elementName.toLowerCase() === el.toLowerCase())
            const recPct = recAss ? (recAss.recoveryPercentage === '' ? 0 : recAss.recoveryPercentage as number) : 100
            for (let i = 0; i < n; i++) {
              const wetWeight = solution.vars[i]
              const material = csvData[i]
              const dryFraction = 1 - material.moisture / 100
              const compVal = getMaterialElementValue(material, el)
              actualWeight += wetWeight * dryFraction * (compVal / 100) * (recPct / 100)
            }
            const achievedPct = alloyWeightVal > 0 ? (actualWeight / alloyWeightVal) * 100 : 0
            const ma = metalAssumptions.find(a => a.elementName === el)
            const metalPct = ma ? (ma.metalPercentage === '' ? 0 : ma.metalPercentage as number) : 0
            actualComposition.push({
              elementName: el,
              target: ma ? `${ma.constraintType === 'min' ? '≥' : ma.constraintType === 'max' ? '≤' : '='} ${metalPct.toFixed(2)}%` : 'N/A',
              achieved: achievedPct,
              status: ma ? checkConstraintMet(achievedPct, ma.constraintType, metalPct) : true,
              unit: '%'
            })
          }
        })

        setOptimizationResult({
          feasible: true, status: 'Optimal Blend Found', totalCost, totalWetWeight, totalDryWeight,
          avgRatePerAlloyTon: totalCost / alloyWeightVal, recipe, actualComposition
        })
      } else {
        setOptimizationResult({
          feasible: false,
          status: solution.status === 'Infeasible' ? 'Infeasible Requirements' : solution.status,
          recipe: [], actualComposition: []
        })
      }
    } catch (err: any) {
      setOptimizeError(err.message || "Calculation error occurred")
    } finally {
      setIsLoadingOptimize(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0F172A] to-[#1A2747] flex items-center justify-center">
        <div className="text-center">
          <svg className="w-12 h-12 animate-spin text-[#F97316] mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.25" />
            <path fill="currentColor" d="M4 12a8 8 0 018-8v0a8 8 0 100 16v0a8 8 0 01-8-8z" opacity="0.75" />
          </svg>
          <p className="text-[#A0AEC0]">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0F172A] to-[#1A2747] flex flex-col">

      {/* Navigation */}
      <nav className="border-b border-[#2D3E52]/50 backdrop-blur-xl shrink-0 sticky top-0 z-50 bg-[#0F172A]/80">
        <div className="max-w-full px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center shadow-lg shadow-[#F97316]/30">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-white">Alloy Craft</span>
          </Link>
          <div className="flex items-center gap-4">
            <button onClick={() => router.push('/account')}
              className="w-11 h-11 rounded-full bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-[#F97316]/30 hover:scale-105 transition-all duration-300">
              {user?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
            </button>
            <button onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2D3E52] text-[#A0AEC0] hover:text-white hover:border-[#F97316]/50 transition-all duration-300">
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Body: Sidebar + Main */}
      <div className="flex flex-1" style={{ minHeight: 0 }}>

        {/* Vertical Sidebar */}
        <aside className="w-64 shrink-0 bg-[#0A1020] border-r border-[#2D3E52]/50 flex flex-col py-6 overflow-y-auto">
          <p className="px-5 mb-3 text-[10px] font-semibold uppercase tracking-widest text-[#718096]">Navigation</p>

          <div>
            <button
              onClick={() => {
                setAlloyCraftOpen(!alloyCraftOpen)
                setActiveSection('alloycraft')
                setActiveSub(null)
              }}
              className={`w-full flex items-center justify-between gap-3 px-5 py-3 text-sm font-semibold transition-all duration-200
                ${activeSection === 'alloycraft' && !activeSub
                  ? 'text-[#F97316] bg-[#F97316]/10 border-r-2 border-[#F97316]'
                  : 'text-[#A0AEC0] hover:text-white hover:bg-[#1A2747]/60'}`}
            >
              <div className="flex items-center gap-3">
                <FlaskConical className="w-4 h-4 shrink-0" />
                <span>AlloyСraft</span>
              </div>
              {alloyCraftOpen ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
            </button>

            {alloyCraftOpen && (
              <div className="mt-1 ml-4 border-l border-[#2D3E52]/60 pl-3 space-y-1">
                 <button
                      onClick={() => {
                        if (activeSub !== 'ferro') resetFormData()
                        setActiveSub('ferro')
                        setActiveSection('alloycraft')
                        }}
                     className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-all duration-200
                    ${activeSub === 'ferro'
                  ? 'bg-[#F97316]/15 text-[#F97316] font-medium'
                   : 'text-[#A0AEC0] hover:text-white hover:bg-[#1A2747]/60'}`}
                   >
               AlloyCraft – Ferro
                </button>
                <button
                  onClick={() => {
                    if (activeSub !== 'chromine') resetFormData()
                    setActiveSub('chromine')
                    setActiveSection('alloycraft')
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-all duration-200
                    ${activeSub === 'chromine' ? 'bg-[#F97316]/15 text-[#F97316] font-medium' : 'text-[#A0AEC0] hover:text-white hover:bg-[#1A2747]/60'}`}
                >
                  AlloyСraft – Chromine
                </button>
                <button
                  onClick={() => {
                    if (activeSub !== 'silicon') resetFormData()
                    setActiveSub('silicon')
                    setActiveSection('alloycraft')
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-all duration-200
                    ${activeSub === 'silicon' ? 'bg-[#F97316]/15 text-[#F97316] font-medium' : 'text-[#A0AEC0] hover:text-white hover:bg-[#1A2747]/60'}`}
                >
                  AlloyСraft – Silicon
                </button>
              </div>
            )}
          </div>

          <div className="my-4 mx-5 border-t border-[#2D3E52]/40" />
          <p className="px-5 mb-3 text-[10px] font-semibold uppercase tracking-widest text-[#718096]">More</p>

          {sidebarExtras.map(({ key, label, Icon }) => (
            <button key={key}
              onClick={() => { setActiveSection(key); setActiveSub(null); setAlloyCraftOpen(false) }}
              className={`w-full flex items-center gap-3 px-5 py-3 text-sm transition-all duration-200
                ${activeSection === key
                  ? 'text-[#F97316] bg-[#F97316]/10 border-r-2 border-[#F97316] font-semibold'
                  : 'text-[#A0AEC0] hover:text-white hover:bg-[#1A2747]/60'}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto px-6 py-10">
          {error && (
            <div className="mb-8 p-4 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400">✕ {error}</div>
          )}

          {user ? (
            <>
              {/* ─── AlloyСraft Section ─── */}
              {activeSection === 'alloycraft' && (
                <>
                  {/* Parent click → Selection Screen */}
                  {activeSub === null && (
                    <div className="flex flex-col items-center justify-center min-h-[60vh]">
                      <div className="mb-10 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#EA580C] flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[#F97316]/30">
                          <FlaskConical className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">AlloyСraft</h1>
                        <p className="text-[#A0AEC0] text-sm max-w-sm mx-auto">
                          Select an alloy module below to begin raw material blending optimization
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-2xl">
                        {[
                          {
                            key: 'ferro',
                            label: 'AlloyCraft – Ferro',
                            desc: 'Ferro alloy raw material blending, optimization & production planning',
                            accent: 'from-[#10B981] to-[#059669]',
                            tag: 'FeMn · FeSi · FeCr',
},
                          {
                            key: 'chromine',
                            label: 'AlloyСraft – Chromine',
                            desc: 'Chromium alloy blending, cost optimization & basicity control for FeCr smelting',
                            accent: 'from-[#F97316] to-[#EA580C]',
                            tag: 'FeCr · HCFeCr · LCFeCr',
                          },
                          {
                            key: 'silicon',
                            label: 'AlloyСraft – Silicon',
                            desc: 'Silicon alloy calculations, SiO₂ recovery assumptions & target composition',
                            accent: 'from-[#3B82F6] to-[#2563EB]',
                            tag: 'FeSi · SiMn · Si Metal',
                          },
                        ].map(mod => (
                          <button
                            key={mod.key}
                            onClick={() => {
                              setActiveSub(mod.key)
                              setAlloyCraftOpen(true)
                            }}
                            className="bg-[#1A2747]/80 border border-[#2D3E52]/60 hover:border-[#F97316]/50 rounded-2xl p-8 text-left transition-all duration-300 hover:bg-[#1A2747] group relative overflow-hidden"
                          >
                            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${mod.accent} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity duration-500`} />
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${mod.accent} flex items-center justify-center mb-5 shadow-lg`}>
                              <FlaskConical className="w-5 h-5 text-white" />
                            </div>
                            <h3 className="text-white font-bold text-lg mb-2 group-hover:text-[#F97316] transition-colors duration-200">
                              {mod.label}
                            </h3>
                            <p className="text-[#A0AEC0] text-sm leading-relaxed mb-4">{mod.desc}</p>
                            <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20">
                              {mod.tag}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sub selected → Calculator */}
                  {activeSub !== null && (
                    <>
                      <div className="mb-8">
                        <h1 className="text-3xl font-bold text-white">
                          AlloyСraft – {activeSub === 'ferro'?'Ferro' : activeSub === 'chromine' ? 'Chromine' : 'Silicon'}
                        </h1>
                       <p className="text-[#A0AEC0] mt-1 text-sm">
                        {activeSub === 'ferro'
                         ? 'Ferro alloy calculations and assumptions'
                         : activeSub === 'chromine'
                        ? 'Chromium alloy calculations and assumptions'
                         : 'Silicon alloy calculations and assumptions'}
                           </p>
                      </div>

                      <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">

                          {/* CSV Upload */}
                          <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F97316]/5 rounded-full blur-2xl group-hover:bg-[#F97316]/10 transition-colors duration-500" />
                            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                              <Upload className="w-6 h-6 text-[#F97316]" /> Raw Material Chemical Composition CSV
                            </h2>
                            <div className="border-2 border-dashed border-[#2D3E52] rounded-xl p-8 text-center hover:border-[#F97316]/50 transition-colors duration-300">
                              <label className="cursor-pointer block">
                                <div className="flex flex-col items-center gap-4">
                                  <Upload className="w-10 h-10 text-[#F97316] animate-pulse" />
                                  <div>
                                    <p className="text-white font-medium">Click to upload raw material assay sheet</p>
                                    <p className="text-sm text-[#A0AEC0] mt-1">Must contain Rate, Moisture, and compound names</p>
                                  </div>
                                </div>
                                <input
                                  key={csvInputKey}
                                  type="file"
                                  accept=".csv"
                                  onChange={handleCsvUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>

                            {csvFile && (
                              <div className="mt-6 flex items-center justify-between bg-[#0F172A]/50 rounded-lg p-4 border border-[#2D3E52]">
                                <div className="flex items-center gap-3">
                                  <span className="text-[#10B981] font-semibold text-sm px-2.5 py-0.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/30">Active</span>
                                  <span className="text-white font-medium truncate max-w-md">{csvFile.name}</span>
                                  <span className="text-xs text-[#A0AEC0]">({csvData.length} compounds parsed)</span>
                                </div>
                                <button onClick={handleClearCsv} className="p-2 hover:bg-[#2D3E52]/50 rounded-lg transition-colors duration-300">
                                  <X className="w-5 h-5 text-[#F97316]" />
                                </button>
                              </div>
                            )}

                            {csvFile && parserDiagnostics && (
                              <div className="mt-4 p-4 bg-[#0F172A]/40 rounded-xl border border-[#2D3E52]/60 text-xs space-y-2 text-[#A0AEC0]">
                                <div className="flex items-center gap-2 text-white font-semibold mb-1">
                                  <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                                  <span>Parser Mapping Diagnostics</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  <div>Name Column: <span className="text-white font-semibold">{parserDiagnostics.nameCol || 'None'}</span></div>
                                  <div>Moisture Column: <span className="text-white font-semibold">{parserDiagnostics.moistCol || 'None'}</span></div>
                                  <div>Rate Column: <span className="text-white font-semibold">{parserDiagnostics.rateCol || 'None'}</span></div>
                                  <div>Total Headers: <span className="text-white font-semibold">{parserDiagnostics.headers.length}</span></div>
                                </div>
                                {parserDiagnostics.warnings.length > 0 && (
                                  <div className="border-t border-[#2D3E52]/40 pt-2 mt-2">
                                    <span className="text-[#F97316] font-medium">Warnings:</span>
                                    <ul className="list-disc pl-4 mt-1 space-y-1">
                                      {parserDiagnostics.warnings.map((w, idx) => <li key={idx}>{w}</li>)}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* CSV Preview */}
                          {csvData.length > 0 && (
                            <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 shadow-xl max-h-[350px] overflow-y-auto">
                              <h3 className="text-lg font-bold text-white mb-4">Extracted Compounds (Preview)</h3>
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm border-collapse">
                                  <thead>
                                    <tr className="border-b border-[#2D3E52] text-[#A0AEC0]">
                                      <th className="py-2 px-3">Compound Name</th>
                                      <th className="py-2 px-3 text-right">Moist %</th>
                                      <th className="py-2 px-3 text-right">Rate (₹)</th>
                                      {availableElements.filter(e => e !== 'BO' && e !== 'Si' && e !== 'C').map(el => (
                                        <th key={el} className="py-2 px-3 text-right">%{el}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {csvData.map((m, i) => (
                                      <tr key={i} className="border-b border-[#2D3E52]/40 hover:bg-[#2D3E52]/20 text-white transition-colors duration-200">
                                        <td className="py-2.5 px-3 font-medium text-[#F97316]">{m.name}</td>
                                        <td className="py-2.5 px-3 text-right text-gray-300">{m.moisture.toFixed(2)}%</td>
                                        <td className="py-2.5 px-3 text-right font-medium text-emerald-400">₹{m.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        {availableElements.filter(e => e !== 'BO' && e !== 'Si' && e !== 'C').map(el => (
                                          <td key={el} className="py-2.5 px-3 text-right text-gray-300">
                                            {m.composition[el] !== undefined ? m.composition[el].toFixed(2) : '-'}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {/* Target Requirements */}
                          <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 shadow-xl">
                            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                              <Scale className="w-6 h-6 text-[#F97316]" /> Target Requirements
                            </h2>

                            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-semibold text-[#A0AEC0] mb-2">Target Alloy Production Weight (Tons)</label>
                                <div className="relative">
                                  <input
                                    type="number"
                                    value={targetAlloyWeight}
                                    placeholder="100"
                                    onChange={(e) => setTargetAlloyWeight(e.target.value === '' ? '' : parseFloat(e.target.value))}
                                    onFocus={() => { if (targetAlloyWeight === 0) setTargetAlloyWeight('') }}
                                    onBlur={() => { if (targetAlloyWeight === '' || targetAlloyWeight === 0) setTargetAlloyWeight(100) }}
                                    className="w-full bg-[#0F172A]/50 border border-[#2D3E52] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F97316]/50 transition-colors duration-300"
                                  />
                                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#A0AEC0] font-semibold">Tons</div>
                                </div>
                                <p className="text-xs text-[#A0AEC0] mt-2">Total alloy weight balanced by recovered alloy elements.</p>
                              </div>
                            </div>

                            <div className="border-t border-[#2D3E52]/50 my-6 pt-6">
                              <h3 className="text-lg font-bold text-white mb-4">Metal Composition Constraints</h3>
                              <div className="space-y-4">
                                <div className="grid grid-cols-12 gap-4 text-xs font-semibold text-[#A0AEC0] uppercase tracking-wider mb-2">
                                  <div className="col-span-5">Element / Property</div>
                                  <div className="col-span-4">Constraint</div>
                                  <div className="col-span-3">Target %</div>
                                </div>

                                {metalAssumptions.map((ma) => (
                                  <div key={ma.id} className="grid grid-cols-12 gap-4 items-center">
                                    <div className="col-span-5">
                                      <select
                                        value={ma.elementName}
                                        onChange={(e) => handleMetalAssumptionChange(ma.id, 'elementName', e.target.value)}
                                        className="w-full bg-[#0F172A]/50 border border-[#2D3E52] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#F97316]/50 transition-colors duration-300"
                                      >
                                        <option value="">Select Target</option>
                                        {availableElements.map(el => (
                                          <option key={el} value={el}>{el === 'BO' ? 'BO (Basicity Ratio)' : el}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="col-span-4">
                                      <select
                                        value={ma.constraintType}
                                        onChange={(e) => handleMetalAssumptionChange(ma.id, 'constraintType', e.target.value)}
                                        className="w-full bg-[#0F172A]/50 border border-[#2D3E52] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#F97316]/50 transition-colors duration-300"
                                      >
                                        <option value="min">Minimum (≥)</option>
                                        <option value="max">Maximum (≤)</option>
                                        <option value="exact">Exact (=)</option>
                                      </select>
                                    </div>
                                    <div className="col-span-2">
                                      <input
                                        type="number"
                                        step="0.01"
                                        value={ma.metalPercentage}
                                        placeholder="0"
                                        onChange={(e) => handleMetalAssumptionChange(ma.id, 'metalPercentage', e.target.value === '' ? '' : parseFloat(e.target.value))}
                                        onFocus={() => { if (ma.metalPercentage === 0) handleMetalAssumptionChange(ma.id, 'metalPercentage', '') }}
                                        onBlur={() => { if (ma.metalPercentage === '') handleMetalAssumptionChange(ma.id, 'metalPercentage', 0) }}
                                        className="w-full bg-[#0F172A]/50 border border-[#2D3E52] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#F97316]/50 transition-colors"
                                      />
                                    </div>
                                    <div className="col-span-1 text-right">
                                      <button
                                        onClick={() => handleRemoveMetalAssumption(ma.id)}
                                        className="p-2 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
                                      >✕</button>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="flex gap-4 mt-6">
                                <button
                                  onClick={handleAddMetalAssumption}
                                  className="py-2.5 px-4 rounded-lg border border-[#2D3E52] text-white font-medium hover:bg-[#2D3E52]/40 transition-colors flex items-center gap-2"
                                >
                                  <Plus className="w-4 h-4" /> Add Metal Assumption
                                </button>
                                <button
                                  onClick={runOptimizer}
                                  disabled={isLoadingOptimize || csvData.length === 0}
                                  className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white font-bold hover:shadow-lg hover:shadow-[#F97316]/30 active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                  {isLoadingOptimize ? (
                                    <>
                                      <svg className="w-5 h-5 animate-spin text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.25" />
                                        <path fill="currentColor" d="M4 12a8 8 0 018-8v0a8 8 0 100 16v0a8 8 0 01-8-8z" opacity="0.75" />
                                      </svg>
                                      Calculating...
                                    </>
                                  ) : (
                                    <><Calculator className="w-5 h-5" /> Run Alloy Optimizer</>
                                  )}
                                </button>
                              </div>

                              {optimizeError && (
                                <div className="mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 text-sm">✕ {optimizeError}</div>
                              )}
                            </div>
                          </div>

                          {/* Recovery Presumptions */}
                          {recoveryAssumptions.length > 0 && (
                            <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 shadow-xl">
                              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                                <Percent className="w-6 h-6 text-[#F97316]" /> Recovery & Smelting Presumptions
                              </h2>
                              <p className="text-sm text-[#A0AEC0] mb-6">Recovery percentage and slag/fume partition factors based on furnace operating specs.</p>

                              <div className="space-y-4">
                                <div className="grid grid-cols-12 gap-4 text-xs font-semibold text-[#A0AEC0] uppercase tracking-wider mb-2">
                                  <div className="col-span-3">Element / Oxide</div>
                                  <div className="col-span-3 text-right">Alloy Recovery %</div>
                                  <div className="col-span-3 text-right">Slag Partition %</div>
                                  <div className="col-span-3 text-right">Fume/Gas %</div>
                                </div>

                                {recoveryAssumptions.map((ass) => (
                                  <div key={ass.id} className="grid grid-cols-12 gap-4 items-center">
                                    <div className="col-span-3">
                                      <select
                                        value={ass.elementName}
                                        onChange={(e) => handleRecoveryAssumptionChange(ass.id, 'elementName', e.target.value)}
                                        className="w-full bg-[#0F172A]/50 border border-[#2D3E52] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-[#F97316]/50 transition-colors"
                                      >
                                        <option value="">Select</option>
                                        {availableElements.filter(el => el !== 'BO').map(el => (
                                          <option key={el} value={el}>{el}</option>
                                        ))}
                                      </select>
                                    </div>
                                    {(['recoveryPercentage', 'slagPercentage', 'fumesPercentage'] as const).map((field, fi) => (
                                      <div key={field} className={fi === 2 ? 'col-span-2' : 'col-span-3'}>
                                        <input
                                          type="number"
                                          step="0.1"
                                          value={ass[field]}
                                          onChange={(e) => handleRecoveryAssumptionChange(ass.id, field, e.target.value === '' ? '' : parseFloat(e.target.value))}
                                          onFocus={() => { if (ass[field] === 0) handleRecoveryAssumptionChange(ass.id, field, '') }}
                                          onBlur={() => { if (ass[field] === '') handleRecoveryAssumptionChange(ass.id, field, 0) }}
                                          className="w-full text-right bg-[#0F172A]/50 border border-[#2D3E52] rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-[#F97316]/50 transition-colors"
                                        />
                                      </div>
                                    ))}
                                    <div className="col-span-1">
                                      <button
                                        onClick={() => handleRemoveRecoveryAssumption(ass.id)}
                                        className="p-1 text-[#EF4444] hover:bg-[#EF4444]/10 rounded"
                                      >✕</button>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <button
                                onClick={handleAddRecoveryAssumption}
                                className="mt-6 py-2 px-4 rounded-lg border border-[#2D3E52] text-white text-sm font-medium hover:bg-[#2D3E52]/40 transition-colors flex items-center gap-2"
                              >
                                <Plus className="w-4 h-4" /> Add Custom Recovery Row
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Right Results Column */}
                        <div className="space-y-6">
                          {optimizationResult ? (
                            <>
                              <div className={`backdrop-blur-2xl border rounded-2xl p-6 shadow-xl ${optimizationResult.feasible ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-red-950/20 border-red-500/30'}`}>
                                <div className="flex items-center gap-3 mb-4">
                                  {optimizationResult.feasible ? (
                                    <>
                                      <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                                      <div>
                                        <h3 className="text-xl font-bold text-white">Optimal Blend Found</h3>
                                        <p className="text-xs text-emerald-400/80">Constraints fully satisfied</p>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <AlertCircle className="w-8 h-8 text-red-400" />
                                      <div>
                                        <h3 className="text-xl font-bold text-white">Infeasible</h3>
                                        <p className="text-xs text-red-400/80">Constraints could not be satisfied</p>
                                      </div>
                                    </>
                                  )}
                                </div>
                                {optimizationResult.feasible && (
                                  <div className="mt-6 space-y-4 pt-4 border-t border-[#2D3E52]/40">
                                    <div className="bg-[#0F172A]/50 border border-[#2D3E52]/40 rounded-xl p-4 flex items-center gap-4">
                                      <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                        <Coins className="w-5 h-5 text-[#10B981]" />
                                      </div>
                                      <div>
                                        <p className="text-xs text-[#A0AEC0] font-medium">Total Blending Cost</p>
                                        <p className="text-2xl font-bold text-white">₹{optimizationResult.totalCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                                        <p className="text-[10px] text-[#A0AEC0] mt-0.5">~ ₹{optimizationResult.avgRatePerAlloyTon.toLocaleString('en-IN', { maximumFractionDigits: 2 })} / ton alloy</p>
                                      </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="bg-[#0F172A]/50 border border-[#2D3E52]/40 rounded-xl p-4">
                                        <p className="text-xs text-[#A0AEC0] font-medium">Total Wet Weight</p>
                                        <p className="text-lg font-bold text-white mt-1">{optimizationResult.totalWetWeight.toFixed(2)} <span className="text-xs text-[#A0AEC0]">Tons</span></p>
                                      </div>
                                      <div className="bg-[#0F172A]/50 border border-[#2D3E52]/40 rounded-xl p-4">
                                        <p className="text-xs text-[#A0AEC0] font-medium">Total Dry Weight</p>
                                        <p className="text-lg font-bold text-[#F97316] mt-1">{optimizationResult.totalDryWeight.toFixed(2)} <span className="text-xs text-[#A0AEC0]">Tons</span></p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              {optimizationResult.feasible && (
                                <>
                                  <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 shadow-xl">
                                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                      <Scale className="w-5 h-5 text-[#F97316]" /> Optimal Recipe Blend
                                    </h3>
                                    <div className="space-y-4">
                                      {optimizationResult.recipe.map((item: any, i: number) => (
                                        <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-[#0F172A]/40 border border-[#2D3E52]/30 hover:border-[#F97316]/50 transition-colors duration-300">
                                          <div>
                                            <p className="font-semibold text-white text-sm">{item.name}</p>
                                            <p className="text-xs text-[#A0AEC0] mt-1">{item.wetWeight.toFixed(2)} t wet ({item.moisture.toFixed(1)}% moist)</p>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-sm font-bold text-[#F97316]">{item.percentage.toFixed(1)}%</p>
                                            <p className="text-xs text-emerald-400 font-semibold mt-1">₹{item.cost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                    <div className="mt-6 pt-6 border-t border-[#2D3E52]/40">
                                      <h4 className="text-xs font-semibold text-[#A0AEC0] uppercase tracking-wider mb-4">Recipe Blend Proportions</h4>
                                      <div className="h-[200px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                          <PieChart>
                                            <Pie data={optimizationResult.recipe} dataKey="wetWeight" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={45}>
                                              {optimizationResult.recipe.map((_: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                              ))}
                                            </Pie>
                                            <ChartTooltip
                                              contentStyle={{ backgroundColor: '#1A2747', borderColor: '#2D3E52', borderRadius: '8px' }}
                                              itemStyle={{ color: '#fff' }}
                                              formatter={(value: any) => [`${Number(value).toFixed(2)} Tons`, 'Weight']}
                                            />
                                          </PieChart>
                                        </ResponsiveContainer>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="bg-[#1A2747]/80 backdrop-blur-2xl border border-[#2D3E52]/60 rounded-2xl p-6 shadow-xl">
                                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                      <ShieldCheck className="w-5 h-5 text-emerald-400" /> Chemistry Verification
                                    </h3>
                                    <div className="space-y-3">
                                      {optimizationResult.actualComposition.map((item: any, i: number) => (
                                        <div key={i} className="flex justify-between items-center p-2.5 rounded-lg border border-[#2D3E52]/30 bg-[#0F172A]/20">
                                          <div>
                                            <p className="text-sm font-semibold text-white">{item.elementName}</p>
                                            <p className="text-[10px] text-[#A0AEC0]">Target: {item.target}</p>
                                          </div>
                                          <div className="text-right flex items-center gap-3">
                                            <p className="text-sm font-bold text-white">{item.achieved.toFixed(2)}{item.unit}</p>
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${item.status ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                              {item.status ? '✓' : '✗'}
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </>
                              )}
                            </>
                          ) : (
                            <div className="bg-[#1A2747]/50 backdrop-blur-2xl border border-[#2D3E52]/40 border-dashed rounded-2xl p-12 text-center text-[#A0AEC0]">
                              <Calculator className="w-12 h-12 text-[#2D3E52] mx-auto mb-4" />
                              <h3 className="text-lg font-bold text-white mb-2">No Optimization Run</h3>
                              <p className="text-sm">Upload your raw materials CSV, configure metal constraints, and click Run Alloy Optimizer to calculate the most cost-efficient recipe blend.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Other Sidebar Sections */}
              {activeSection !== 'alloycraft' && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#1A2747]/80 border border-[#2D3E52]/60 flex items-center justify-center mb-6">
                    {(() => {
                      const item = sidebarExtras.find(s => s.key === activeSection)
                      if (!item) return null
                      const { Icon } = item
                      return <Icon className="w-7 h-7 text-[#F97316]" />
                    })()}
                  </div>
                  <h2 className="text-2xl font-bold text-white capitalize mb-2">
                    {sidebarExtras.find(s => s.key === activeSection)?.label}
                  </h2>
                  <p className="text-[#A0AEC0] text-sm max-w-sm">This section is coming soon. You can add content here when needed.</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center">
              <p className="text-[#A0AEC0] mb-4">Failed to load user profile</p>
              <Link href="/" className="inline-block px-6 py-2 rounded-lg bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-medium hover:shadow-lg hover:shadow-[#F97316]/50 transition-all duration-300">
                Back to Login
              </Link>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  )
}