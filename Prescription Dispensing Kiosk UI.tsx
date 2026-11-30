import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  LogOut,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  User,
  Phone,
  ShieldCheck,
  PackageCheck,
  SlidersHorizontal,
  RotateCcw,
  ChevronRight,
  Pill,
  Stethoscope,
  Calendar,
  Check,
  Loader2,
  Sparkles,
} from 'lucide-react';

/**
 * ============================================================================
 * 1. THEME & CONFIGURATION CONSTANTS
 * ============================================================================
 * Easily customize colors, default availability rules, and reference dates
 * to match your exact PowerPoint branding or clinical requirements.
 */
const THEME_CONFIG = {
  // Primary Medical Emerald / Forest Green Palette
  primary: '#0F6E4A',
  primaryHover: '#0B573A',
  primaryLight: '#E8F5EF',
  primaryBorder: '#B7DFCE',
  // Welcome Screen Gradient
  welcomeGradientStart: '#0D6342',
  welcomeGradientEnd: '#137A53',
  // Neutrals & Surfaces
  surface: '#FFFFFF',
  background: '#F4F7F6',
  textPrimary: '#16221E',
  textSecondary: '#4E615A',
  textMuted: '#788B84',
  borderSubtle: '#DCE5E1',
};

// Configurable Demo Reference Date (matches prompt's Nov 2026 prescription timeline)
const DEMO_REFERENCE_DATE_ISO = '2026-11-30';

// Default prescription validity window in days (configurable in UI)
const DEFAULT_AVAILABILITY_DAYS = 14;

// Threshold in days for triggering "Expiring soon" warning status
const EXPIRING_SOON_THRESHOLD_DAYS = 4;

/**
 * ============================================================================
 * 2. DEMO PATIENT & PRESCRIPTION DATASETS
 * ============================================================================
 * Realistic fictional patients with multiple active, expiring, and expired
 * prescriptions to demonstrate automatic status evaluation.
 */
const DEMO_PATIENTS = [
  {
    id: 'pat-01',
    fullName: 'John Miller',
    firstName: 'John',
    phone: '555-014-8821',
    email: 'john.miller@example.com',
    dob: 'Apr 12, 1984',
    prescriptions: [
      {
        id: 'rx-101',
        medicineName: 'Amoxicillin',
        strength: '500 mg',
        form: 'Capsules (30 ct)',
        doctor: 'Dr. Sarah Mitchell',
        datePrescribed: '2026-11-20', // +14 days = Dec 4, 2026 (4 days left -> Expiring soon)
        bayCode: 'A-04',
        instructions: 'Take 1 capsule by mouth three times daily for 10 days.',
      },
      {
        id: 'rx-102',
        medicineName: 'Ibuprofen',
        strength: '200 mg',
        form: 'Tablets (60 ct)',
        doctor: 'Dr. James Wilson',
        datePrescribed: '2026-11-23', // +14 days = Dec 7, 2026 (7 days left -> Available)
        bayCode: 'B-11',
        instructions: 'Take 1 to 2 tablets every 6 hours as needed with food.',
      },
      {
        id: 'rx-103',
        medicineName: 'Metformin',
        strength: '500 mg',
        form: 'Extended-Release Tablets (30 ct)',
        doctor: 'Dr. Emily Carter',
        datePrescribed: '2026-11-26', // +14 days = Dec 10, 2026 (10 days left -> Available)
        bayCode: 'C-02',
        instructions: 'Take 1 tablet once daily with evening meal.',
      },
      {
        id: 'rx-104',
        medicineName: 'Lisinopril',
        strength: '10 mg',
        form: 'Tablets (30 ct)',
        doctor: 'Dr. Sarah Mitchell',
        datePrescribed: '2026-11-12', // +14 days = Nov 26, 2026 (Expired as of Nov 30)
        bayCode: 'A-09',
        instructions: 'Take 1 tablet by mouth once daily.',
      },
    ],
  },
  {
    id: 'pat-02',
    fullName: 'Maria Santos',
    firstName: 'Maria',
    phone: '555-019-3340',
    email: 'maria.santos@example.com',
    dob: 'Sep 28, 1979',
    prescriptions: [
      {
        id: 'rx-201',
        medicineName: 'Atorvastatin',
        strength: '20 mg',
        form: 'Tablets (30 ct)',
        doctor: 'Dr. Robert Chen',
        datePrescribed: '2026-11-25',
        bayCode: 'B-03',
        instructions: 'Take 1 tablet once daily in the evening.',
      },
      {
        id: 'rx-202',
        medicineName: 'Cetirizine',
        strength: '10 mg',
        form: 'Tablets (30 ct)',
        doctor: 'Dr. Hannah Brooks',
        datePrescribed: '2026-11-18',
        bayCode: 'D-07',
        instructions: 'Take 1 tablet once daily for allergy symptoms.',
      },
      {
        id: 'rx-203',
        medicineName: 'Omeprazole',
        strength: '20 mg',
        form: 'Delayed-Release Capsules (30 ct)',
        doctor: 'Dr. Robert Chen',
        datePrescribed: '2026-11-10',
        bayCode: 'C-08',
        instructions: 'Take 1 capsule before breakfast daily.',
      },
    ],
  },
  {
    id: 'pat-03',
    fullName: 'David Chen',
    firstName: 'David',
    phone: '555-017-6092',
    email: 'david.chen@example.com',
    dob: 'Jan 15, 1991',
    prescriptions: [
      {
        id: 'rx-301',
        medicineName: 'Azithromycin',
        strength: '250 mg',
        form: 'Tablets (6 ct Z-Pak)',
        doctor: 'Dr. Priya Patel',
        datePrescribed: '2026-11-28',
        bayCode: 'A-01',
        instructions: 'Take 2 tablets on Day 1, then 1 tablet daily Days 2-5.',
      },
      {
        id: 'rx-302',
        medicineName: 'Albuterol Sulfate',
        strength: '90 mcg',
        form: 'HFA Inhaler (1 unit)',
        doctor: 'Dr. Priya Patel',
        datePrescribed: '2026-11-22',
        bayCode: 'D-02',
        instructions: 'Inhale 2 puffs every 4 to 6 hours as needed.',
      },
    ],
  },
];

/**
 * ============================================================================
 * 3. DATE & PRESCRIPTION STATUS HELPERS
 * ============================================================================
 */
function parseISODate(isoStr) {
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(dateObj, days) {
  const result = new Date(dateObj);
  result.setDate(result.getDate() + Number(days));
  return result;
}

function formatDisplayDate(dateObj) {
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function computePrescriptionStatus(prescription, availabilityDays, referenceDateStr, isDispensed) {
  const prescribedDate = parseISODate(prescription.datePrescribed);
  const availableUntilDate = addDays(prescribedDate, availabilityDays);
  const refDate = parseISODate(referenceDateStr);

  // Difference in whole days (availableUntil - referenceDate)
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.round((availableUntilDate - refDate) / msPerDay);

  if (isDispensed) {
    return {
      code: 'DISPENSED',
      label: 'Dispensed',
      daysRemaining,
      prescribedFormatted: formatDisplayDate(prescribedDate),
      availableUntilFormatted: formatDisplayDate(availableUntilDate),
      canSelect: false,
    };
  }

  if (daysRemaining < 0) {
    return {
      code: 'EXPIRED',
      label: 'Expired',
      daysRemaining,
      prescribedFormatted: formatDisplayDate(prescribedDate),
      availableUntilFormatted: formatDisplayDate(availableUntilDate),
      canSelect: false,
    };
  }

  if (daysRemaining <= EXPIRING_SOON_THRESHOLD_DAYS) {
    return {
      code: 'EXPIRING_SOON',
      label: 'Expiring soon',
      daysRemaining,
      prescribedFormatted: formatDisplayDate(prescribedDate),
      availableUntilFormatted: formatDisplayDate(availableUntilDate),
      canSelect: true,
    };
  }

  return {
    code: 'AVAILABLE',
    label: 'Available for pickup',
    daysRemaining,
    prescribedFormatted: formatDisplayDate(prescribedDate),
    availableUntilFormatted: formatDisplayDate(availableUntilDate),
    canSelect: true,
  };
}

/**
 * ============================================================================
 * 4. SCREEN COMPONENTS
 * ============================================================================
 */

/**
 * SCREEN 1: WELCOME SCREEN (STRICT MINIMALISM)
 * - Displays ONLY "TOUCH TO START" centered prominently, plus small digital
 *   time in top-left and date in top-right.
 * - No logo, subtitle, instructions, or extra widgets.
 */
function WelcomeScreen({ onStart, referenceDateStr }) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTopDate = useMemo(() => {
    const d = parseISODate(referenceDateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [referenceDateStr]);

  return (
    <div
      onClick={onStart}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onStart();
      }}
      aria-label="Touch to Start"
      className="relative w-full h-full flex-1 flex flex-col justify-between select-none cursor-pointer overflow-hidden transition-opacity duration-300"
      style={{
        background: `linear-gradient(145deg, ${THEME_CONFIG.welcomeGradientStart} 0%, ${THEME_CONFIG.welcomeGradientEnd} 100%)`,
      }}
    >
      {/* Top Bar: Digital Time (Left) and Date (Right) ONLY */}
      <div className="w-full flex items-center justify-between px-8 pt-6 md:px-12 md:pt-8 text-white/90 font-medium tracking-wide text-base md:text-xl">
        <span className="tabular-nums">{timeStr || '09:42 AM'}</span>
        <span>{formattedTopDate}</span>
      </div>

      {/* Center Area: "TOUCH TO START" ONLY */}
      <div className="flex-1 flex items-center justify-center px-6">
        <h1 className="welcome-pulse text-white font-semibold tracking-[0.14em] text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-center uppercase">
          TOUCH TO START
        </h1>
      </div>

      {/* Bottom Spacer for symmetrical vertical centering */}
      <div className="h-12 md:h-16" />
    </div>
  );
}

/**
 * SCREEN 2: PATIENT LOGIN
 * - Clean white & neutral kiosk screen with green accents.
 * - Full Name + Phone Number OR Email inputs.
 * - Prominent LOGIN button + Back button to Welcome screen.
 * - Discreet Demo Patient Quick-Fill strip for effortless prototype evaluation.
 */
function PatientLoginScreen({ onBack, onLoginSuccess }) {
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = fullName.trim().toLowerCase();
    const cleanContact = contact.trim().toLowerCase().replace(/[\s()-]/g, '');

    if (!cleanName || !cleanContact) {
      setErrorMsg('Please enter both your full name and your phone number or email address.');
      return;
    }

    const matchedPatient = DEMO_PATIENTS.find((p) => {
      const nameMatch = p.fullName.toLowerCase() === cleanName;
      const normalizedPhone = p.phone.replace(/[\s()-]/g, '').toLowerCase();
      const normalizedEmail = p.email.toLowerCase();
      return nameMatch && (normalizedPhone === cleanContact || normalizedEmail === cleanContact);
    });

    if (!matchedPatient) {
      setErrorMsg(
        'No matching active patient record found. Please verify your details or select a demo patient below.'
      );
      return;
    }

    onLoginSuccess(matchedPatient);
  };

  const handleQuickFill = (patient) => {
    setFullName(patient.fullName);
    setContact(patient.phone);
    setErrorMsg('');
  };

  return (
    <div
      className="w-full h-full flex-1 flex flex-col justify-between p-6 md:p-10 overflow-y-auto"
      style={{ backgroundColor: THEME_CONFIG.background }}
    >
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white border text-base font-medium shadow-xs hover:bg-emerald-50/60 active:scale-[0.99] transition cursor-pointer"
          style={{
            borderColor: THEME_CONFIG.borderSubtle,
            color: THEME_CONFIG.textPrimary,
          }}
        >
          <ArrowLeft className="w-5 h-5" style={{ color: THEME_CONFIG.primary }} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
          <ShieldCheck className="w-5 h-5" style={{ color: THEME_CONFIG.primary }} />
          <span>Patient Verification</span>
        </div>
      </div>

      {/* Main Centered Login Card */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-xl w-full mx-auto my-2">
        <div
          className="w-full bg-white rounded-2xl border p-7 md:p-10 shadow-sm"
          style={{ borderColor: THEME_CONFIG.borderSubtle }}
        >
          <div className="mb-7">
            <h2
              className="text-2xl md:text-3xl font-semibold tracking-tight"
              style={{ color: THEME_CONFIG.textPrimary }}
            >
              Patient Login
            </h2>
            <p className="mt-1.5 text-base" style={{ color: THEME_CONFIG.textSecondary }}>
              Enter your details to view and dispense your active prescriptions.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            {/* Full Name Input */}
            <div>
              <label
                htmlFor="patient-fullname"
                className="block text-sm font-semibold uppercase tracking-wider mb-2"
                style={{ color: THEME_CONFIG.textSecondary }}
              >
                Full Name
              </label>
              <div className="relative">
                <User
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: THEME_CONFIG.textMuted }}
                />
                <input
                  id="patient-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., John Miller"
                  autoComplete="off"
                  className="w-full h-14 pl-12 pr-4 rounded-xl border text-lg font-medium focus:outline-none focus:ring-2 transition"
                  style={{
                    borderColor: THEME_CONFIG.borderSubtle,
                    color: THEME_CONFIG.textPrimary,
                    '--tw-ring-color': THEME_CONFIG.primary,
                  }}
                />
              </div>
            </div>

            {/* Phone Number OR Email Input */}
            <div>
              <label
                htmlFor="patient-contact"
                className="block text-sm font-semibold uppercase tracking-wider mb-2"
                style={{ color: THEME_CONFIG.textSecondary }}
              >
                Phone Number or Email
              </label>
              <div className="relative">
                <Phone
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: THEME_CONFIG.textMuted }}
                />
                <input
                  id="patient-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g., 555-014-8821 or john.miller@example.com"
                  autoComplete="off"
                  className="w-full h-14 pl-12 pr-4 rounded-xl border text-lg font-medium focus:outline-none focus:ring-2 transition"
                  style={{
                    borderColor: THEME_CONFIG.borderSubtle,
                    color: THEME_CONFIG.textPrimary,
                    '--tw-ring-color': THEME_CONFIG.primary,
                  }}
                />
              </div>
            </div>

            {/* Validation Feedback */}
            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Prominent LOGIN Button */}
            <button
              type="submit"
              className="w-full h-15 py-4 rounded-xl text-white font-semibold text-lg tracking-wide shadow-sm hover:opacity-95 active:scale-[0.99] transition cursor-pointer mt-2"
              style={{ backgroundColor: THEME_CONFIG.primary }}
            >
              LOGIN
            </button>
          </form>
        </div>

        {/* Discreet Demo Patient Quick-Fill Bar */}
        <div className="w-full mt-4 flex flex-wrap items-center justify-between gap-2 px-2">
          <span className="text-xs font-medium uppercase tracking-wider" style={{ color: THEME_CONFIG.textMuted }}>
            Demo Accounts (Tap to Auto-Fill):
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {DEMO_PATIENTS.map((pat) => (
              <button
                key={pat.id}
                type="button"
                onClick={() => handleQuickFill(pat)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border hover:border-emerald-600 transition cursor-pointer"
                style={{
                  borderColor: THEME_CONFIG.borderSubtle,
                  color: THEME_CONFIG.textPrimary,
                }}
              >
                {pat.fullName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Subtle Reference Note */}
      <div className="text-center text-xs" style={{ color: THEME_CONFIG.textMuted }}>
        Touchscreen Demonstration Mode • No real patient records or live pharmacy network connected
      </div>
    </div>
  );
}

/**
 * SCREEN 3: ACTIVE PRESCRIPTIONS DASHBOARD (HIGHEST PRIORITY)
 * - Header: Greeting ("Hello, John"), Heading ("Your Active Prescriptions"),
 *   count badge of available prescriptions, configurable availability days toggle,
 *   and Logout button.
 * - Main section: Clean, scannable HORIZONTAL ROW / TABLE FORMAT with aligned columns:
 *   1. Medicine Name (+ status indicator)
 *   2. Strength / Dosage
 *   3. Prescribing Doctor
 *   4. Date Prescribed
 *   5. Available Until
 *   6. Action ("SELECT" button)
 */
function ActivePrescriptionsScreen({
  patient,
  dispensedIds,
  availabilityDays,
  setAvailabilityDays,
  referenceDateStr,
  onSelectPrescription,
  onLogout,
  onResetDemo,
}) {
  const [showConfigPopover, setShowConfigPopover] = useState(false);

  // Enrich prescriptions with computed dates & statuses
  const enrichedPrescriptions = useMemo(() => {
    return patient.prescriptions.map((rx) => {
      const isDispensed = dispensedIds.includes(rx.id);
      const status = computePrescriptionStatus(
        rx,
        availabilityDays,
        referenceDateStr,
        isDispensed
      );
      return {
        ...rx,
        status,
      };
    });
  }, [patient, dispensedIds, availabilityDays, referenceDateStr]);

  const availableCount = useMemo(
    () => enrichedPrescriptions.filter((rx) => rx.status.canSelect).length,
    [enrichedPrescriptions]
  );

  const renderStatusBadge = (status) => {
    switch (status.code) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            Available for pickup
          </span>
        );
      case 'EXPIRING_SOON':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Expiring soon ({status.daysRemaining}d left)
          </span>
        );
      case 'DISPENSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Dispensed
          </span>
        );
      case 'EXPIRED':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Expired
          </span>
        );
    }
  };

  return (
    <div
      className="w-full h-full flex-1 flex flex-col justify-between p-6 md:p-9 min-h-0"
      style={{ backgroundColor: THEME_CONFIG.background }}
    >
      {/* Top Header Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b" style={{ borderColor: THEME_CONFIG.borderSubtle }}>
        <div>
          <p className="text-base md:text-lg font-medium" style={{ color: THEME_CONFIG.primary }}>
            Hello, {patient.firstName}
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-0.5">
            <h1
              className="text-2xl md:text-3xl font-bold tracking-tight"
              style={{ color: THEME_CONFIG.textPrimary }}
            >
              Your Active Prescriptions
            </h1>
            <span
              className="inline-flex items-center px-3.5 py-1 rounded-full text-sm font-semibold"
              style={{
                backgroundColor: THEME_CONFIG.primaryLight,
                color: THEME_CONFIG.primary,
                border: `1px solid ${THEME_CONFIG.primaryBorder}`,
              }}
            >
              {availableCount} {availableCount === 1 ? 'Prescription' : 'Prescriptions'} Ready
            </span>
          </div>
        </div>

        {/* Right Controls: Validity Rule Config + Reset + Logout */}
        <div className="flex items-center gap-3 relative">
          <button
            type="button"
            onClick={() => setShowConfigPopover((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border text-sm font-medium hover:bg-emerald-50/50 transition cursor-pointer"
            style={{
              borderColor: THEME_CONFIG.borderSubtle,
              color: THEME_CONFIG.textSecondary,
            }}
            title="Configure Prescription Availability Window"
          >
            <SlidersHorizontal className="w-4 h-4" style={{ color: THEME_CONFIG.primary }} />
            <span>Window: {availabilityDays}d</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border text-sm font-medium hover:bg-slate-50 transition cursor-pointer"
            style={{
              borderColor: THEME_CONFIG.borderSubtle,
              color: THEME_CONFIG.textSecondary,
            }}
            title="Reset Demo to Welcome Screen"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border text-base font-semibold hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition cursor-pointer"
            style={{
              borderColor: THEME_CONFIG.borderSubtle,
              color: THEME_CONFIG.textPrimary,
            }}
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>

          {/* Configurable Validity Window Popover */}
          {showConfigPopover && (
            <div
              className="absolute right-0 top-15 z-30 w-80 bg-white rounded-2xl border p-5 shadow-lg"
              style={{ borderColor: THEME_CONFIG.borderSubtle }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold" style={{ color: THEME_CONFIG.textPrimary }}>
                  Availability Window Rule
                </span>
                <button
                  type="button"
                  onClick={() => setShowConfigPopover(false)}
                  className="text-xs font-semibold px-2 py-1 rounded hover:bg-slate-100 cursor-pointer"
                  style={{ color: THEME_CONFIG.primary }}
                >
                  Done
                </button>
              </div>
              <p className="text-xs mb-3 leading-relaxed" style={{ color: THEME_CONFIG.textSecondary }}>
                Adjust how many days after the prescription date a medication remains available for pickup (Default: 14 days).
              </p>
              <div className="flex items-center gap-2">
                {[7, 14, 21, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setAvailabilityDays(days)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                      availabilityDays === days ? 'text-white' : 'bg-white'
                    }`}
                    style={{
                      backgroundColor: availabilityDays === days ? THEME_CONFIG.primary : '#FFFFFF',
                      borderColor:
                        availabilityDays === days ? THEME_CONFIG.primary : THEME_CONFIG.borderSubtle,
                      color: availabilityDays === days ? '#FFFFFF' : THEME_CONFIG.textPrimary,
                    }}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content: Clean Horizontal Table / Row Format */}
      <main className="flex-1 my-5 min-h-0 flex flex-col">
        <div
          className="w-full flex-1 min-h-[260px] bg-white rounded-2xl border shadow-xs flex flex-col overflow-hidden"
          style={{ borderColor: THEME_CONFIG.borderSubtle }}
        >
          {/* Horizontally & Vertically Scrollable Table Wrapper */}
          <div className="flex-1 min-h-0 overflow-auto">
            <div className="min-w-[820px]">
              {/* Sticky Table Column Headers (6 strictly aligned columns) */}
              <div
                className="sticky top-0 z-10 grid grid-cols-12 items-center px-6 py-4 border-b text-xs md:text-sm font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: '#F8FAF9',
                  borderColor: THEME_CONFIG.borderSubtle,
                  color: THEME_CONFIG.textSecondary,
                }}
              >
                <div className="col-span-3">Medicine Name</div>
                <div className="col-span-2">Strength / Dosage</div>
                <div className="col-span-2">Prescribing Doctor</div>
                <div className="col-span-2">Date Prescribed</div>
                <div className="col-span-1">Available Until</div>
                <div className="col-span-2 text-right">Action</div>
              </div>

              {/* Prescription Rows */}
              <div className="divide-y" style={{ borderColor: THEME_CONFIG.borderSubtle }}>
                {enrichedPrescriptions.map((rx) => {
                  const isSelectable = rx.status.canSelect;

                  return (
                    <div
                      key={rx.id}
                      className={`grid grid-cols-12 items-center px-6 py-4 md:py-5 transition-colors ${
                        isSelectable ? 'hover:bg-emerald-50/35' : 'bg-slate-50/60 opacity-80'
                      }`}
                    >
                      {/* Column 1: Medicine Name + Status Indicator */}
                      <div className="col-span-3 pr-3">
                        <div
                          className="text-base md:text-lg font-bold leading-snug"
                          style={{ color: THEME_CONFIG.textPrimary }}
                        >
                          {rx.medicineName}
                        </div>
                        <div className="mt-1.5">{renderStatusBadge(rx.status)}</div>
                      </div>

                      {/* Column 2: Strength / Dosage */}
                      <div className="col-span-2 pr-2">
                        <span
                          className="text-base md:text-lg font-semibold"
                          style={{ color: THEME_CONFIG.textPrimary }}
                        >
                          {rx.strength}
                        </span>
                        <div className="text-xs mt-0.5" style={{ color: THEME_CONFIG.textMuted }}>
                          {rx.form}
                        </div>
                      </div>

                      {/* Column 3: Prescribing Doctor */}
                      <div
                        className="col-span-2 pr-2 text-sm md:text-base font-medium"
                        style={{ color: THEME_CONFIG.textPrimary }}
                      >
                        {rx.doctor}
                      </div>

                      {/* Column 4: Date Prescribed */}
                      <div
                        className="col-span-2 pr-2 text-sm md:text-base tabular-nums"
                        style={{ color: THEME_CONFIG.textSecondary }}
                      >
                        {rx.status.prescribedFormatted}
                      </div>

                      {/* Column 5: Available Until */}
                      <div
                        className="col-span-1 pr-2 text-sm md:text-base font-medium tabular-nums"
                        style={{
                          color:
                            rx.status.code === 'EXPIRED'
                              ? '#B91C1C'
                              : rx.status.code === 'EXPIRING_SOON'
                              ? '#B45309'
                              : THEME_CONFIG.textPrimary,
                        }}
                      >
                        {rx.status.availableUntilFormatted}
                      </div>

                      {/* Column 6: Action */}
                      <div className="col-span-2 flex justify-end">
                        {isSelectable ? (
                          <button
                            type="button"
                            onClick={() => onSelectPrescription(rx)}
                            className="inline-flex items-center justify-center gap-1.5 min-w-[126px] px-5 py-3 rounded-xl text-white font-semibold text-sm md:text-base tracking-wide shadow-xs hover:opacity-95 active:scale-[0.98] transition cursor-pointer"
                            style={{ backgroundColor: THEME_CONFIG.primary }}
                          >
                            <span>SELECT</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <span
                            className="inline-flex items-center justify-center min-w-[126px] px-4 py-3 rounded-xl border text-xs md:text-sm font-semibold uppercase tracking-wider select-none"
                            style={{
                              borderColor: THEME_CONFIG.borderSubtle,
                              color: THEME_CONFIG.textMuted,
                              backgroundColor: '#F3F5F4',
                            }}
                          >
                            {rx.status.code === 'DISPENSED' ? 'Collected' : 'Unavailable'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Footer Status Bar */}
      <footer className="flex items-center justify-between text-xs md:text-sm" style={{ color: THEME_CONFIG.textMuted }}>
        <span>Reference Date: {formatDisplayDate(parseISODate(referenceDateStr))}</span>
        <span>Touch SELECT on an available medication row to proceed to dispensing</span>
      </footer>
    </div>
  );
}

/**
 * SCREEN 4: CONFIRM PRESCRIPTION SELECTION
 * - Shows selected medicine name, strength, prescribing doctor, prescription date,
 *   confirmation message, prominent CONFIRM button, and BACK button.
 */
function ConfirmPrescriptionScreen({ patient, prescription, onBack, onConfirm }) {
  return (
    <div
      className="w-full h-full flex-1 flex flex-col justify-between p-6 md:p-10 overflow-y-auto"
      style={{ backgroundColor: THEME_CONFIG.background }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-white border text-base font-medium shadow-xs hover:bg-emerald-50/60 transition cursor-pointer"
          style={{
            borderColor: THEME_CONFIG.borderSubtle,
            color: THEME_CONFIG.textPrimary,
          }}
        >
          <ArrowLeft className="w-5 h-5" style={{ color: THEME_CONFIG.primary }} />
          <span>BACK</span>
        </button>

        <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
          Patient: <strong style={{ color: THEME_CONFIG.textPrimary }}>{patient.fullName}</strong>
        </span>
      </div>

      {/* Center Confirmation Card */}
      <div className="flex-1 flex items-center justify-center my-4">
        <div
          className="w-full max-w-2xl bg-white rounded-2xl border p-7 md:p-10 shadow-sm"
          style={{ borderColor: THEME_CONFIG.borderSubtle }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: THEME_CONFIG.primaryLight }}
            >
              <Pill className="w-6 h-6" style={{ color: THEME_CONFIG.primary }} />
            </div>
            <div>
              <h2
                className="text-2xl md:text-3xl font-bold tracking-tight"
                style={{ color: THEME_CONFIG.textPrimary }}
              >
                Confirm Prescription Dispensing
              </h2>
            </div>
          </div>

          {/* Confirmation Message */}
          <p className="text-base mb-6" style={{ color: THEME_CONFIG.textSecondary }}>
            Please review your prescription details below and press <strong>CONFIRM</strong> to dispense your sealed medication package.
          </p>

          {/* Structured Details Grid */}
          <div
            className="rounded-xl border divide-y mb-6"
            style={{
              borderColor: THEME_CONFIG.borderSubtle,
              backgroundColor: '#FAFDFB',
            }}
          >
            <div className="grid grid-cols-2 px-5 py-4">
              <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
                Medicine Name
              </span>
              <span className="text-lg font-bold text-right" style={{ color: THEME_CONFIG.textPrimary }}>
                {prescription.medicineName}
              </span>
            </div>

            <div className="grid grid-cols-2 px-5 py-4">
              <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
                Strength / Dosage
              </span>
              <span className="text-lg font-semibold text-right" style={{ color: THEME_CONFIG.textPrimary }}>
                {prescription.strength} ({prescription.form})
              </span>
            </div>

            <div className="grid grid-cols-2 px-5 py-4">
              <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
                Prescribing Doctor
              </span>
              <span className="text-base font-semibold text-right" style={{ color: THEME_CONFIG.textPrimary }}>
                {prescription.doctor}
              </span>
            </div>

            <div className="grid grid-cols-2 px-5 py-4">
              <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
                Prescription Date
              </span>
              <span className="text-base font-medium text-right" style={{ color: THEME_CONFIG.textPrimary }}>
                {prescription.status.prescribedFormatted}
              </span>
            </div>

            <div className="grid grid-cols-2 px-5 py-4">
              <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
                Available Until
              </span>
              <span className="text-base font-medium text-right" style={{ color: THEME_CONFIG.primary }}>
                {prescription.status.availableUntilFormatted}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={onBack}
              className="h-14 rounded-xl border bg-white font-semibold text-base md:text-lg hover:bg-slate-50 active:scale-[0.99] transition cursor-pointer"
              style={{
                borderColor: THEME_CONFIG.borderSubtle,
                color: THEME_CONFIG.textPrimary,
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="h-14 rounded-xl text-white font-semibold text-base md:text-lg tracking-wide shadow-sm hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
              style={{ backgroundColor: THEME_CONFIG.primary }}
            >
              CONFIRM
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Disclaimer */}
      <div className="text-center text-xs" style={{ color: THEME_CONFIG.textMuted }}>
        Demonstration prototype only • Simulated medication dispensing workflow
      </div>
    </div>
  );
}

/**
 * SCREEN 5: SIMULATED DISPENSING PROGRESS
 * - Realistic multi-step automated kiosk progress feedback.
 * - Automatically advances to Collection Confirmation once complete.
 */
function DispensingProgressScreen({ prescription, onDispenseComplete }) {
  const [stepIndex, setStepIndex] = useState(0);

  const steps = [
    'Verifying prescription authorization record...',
    `Locating sealed package in bay ${prescription.bayCode}...`,
    'Performing barcode & dosage verification...',
    'Delivering medication to lower collection chute...',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 850);

    const completeTimer = setTimeout(() => {
      onDispenseComplete();
    }, 3600);

    return () => {
      clearInterval(interval);
      clearTimeout(completeTimer);
    };
  }, [onDispenseComplete, steps.length]);

  const progressPercent = Math.min(100, Math.round(((stepIndex + 1) / steps.length) * 100));

  return (
    <div
      className="w-full h-full flex-1 flex flex-col items-center justify-center p-6 md:p-10 overflow-y-auto"
      style={{ backgroundColor: THEME_CONFIG.background }}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border p-8 md:p-11 shadow-sm text-center"
        style={{ borderColor: THEME_CONFIG.borderSubtle }}
      >
        {/* Animated Loader Icon */}
        <div
          className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
          style={{ backgroundColor: THEME_CONFIG.primaryLight }}
        >
          <Loader2
            className="w-10 h-10 animate-spin"
            style={{ color: THEME_CONFIG.primary }}
          />
        </div>

        <h2
          className="text-2xl md:text-3xl font-bold tracking-tight"
          style={{ color: THEME_CONFIG.textPrimary }}
        >
          Dispensing Medication
        </h2>
        <p className="mt-2 text-lg font-medium" style={{ color: THEME_CONFIG.primary }}>
          {prescription.medicineName} — {prescription.strength}
        </p>

        {/* Smooth Progress Bar */}
        <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden mt-8 mb-4">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: THEME_CONFIG.primary,
            }}
          />
        </div>

        {/* Step Status Text */}
        <p className="text-base font-medium min-h-[24px]" style={{ color: THEME_CONFIG.textSecondary }}>
          {steps[stepIndex]}
        </p>

        {/* Step Dots */}
        <div className="mt-7 space-y-2.5 text-left max-w-md mx-auto">
          {steps.map((label, idx) => {
            const isDone = idx < stepIndex;
            const isCurrent = idx === stepIndex;
            return (
              <div key={label} className="flex items-center gap-3 text-sm">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isDone || isCurrent ? THEME_CONFIG.primary : '#E2E8F0',
                    color: '#FFFFFF',
                  }}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : <span className="text-[10px]">{idx + 1}</span>}
                </div>
                <span
                  style={{
                    color: isDone || isCurrent ? THEME_CONFIG.textPrimary : THEME_CONFIG.textMuted,
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * SCREEN 6: COLLECTION CONFIRMATION
 * - Clear confirmation instructing patient to retrieve medication from lower chute.
 * - Options to return to Active Prescriptions (if picking up another) or Done / Logout.
 */
function CollectionConfirmationScreen({
  patient,
  prescription,
  remainingAvailableCount,
  onBackToPrescriptions,
  onDoneLogout,
}) {
  return (
    <div
      className="w-full h-full flex-1 flex flex-col justify-between p-6 md:p-10 overflow-y-auto"
      style={{ backgroundColor: THEME_CONFIG.background }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
          Dispensing Complete
        </span>
        <span className="text-sm font-medium" style={{ color: THEME_CONFIG.textSecondary }}>
          Patient: <strong style={{ color: THEME_CONFIG.textPrimary }}>{patient.fullName}</strong>
        </span>
      </div>

      {/* Main Confirmation Card */}
      <div className="flex-1 flex items-center justify-center my-4">
        <div
          className="w-full max-w-2xl bg-white rounded-2xl border p-8 md:p-11 shadow-sm text-center"
          style={{ borderColor: THEME_CONFIG.borderSubtle }}
        >
          <div
            className="w-20 h-20 rounded-full mx-auto mb-5 flex items-center justify-center"
            style={{ backgroundColor: THEME_CONFIG.primaryLight }}
          >
            <PackageCheck className="w-11 h-11" style={{ color: THEME_CONFIG.primary }} />
          </div>

          <h2
            className="text-2xl md:text-4xl font-bold tracking-tight"
            style={{ color: THEME_CONFIG.textPrimary }}
          >
            Medication Ready for Collection
          </h2>
          <p className="mt-2.5 text-base md:text-lg max-w-lg mx-auto" style={{ color: THEME_CONFIG.textSecondary }}>
            Please collect your sealed prescription package from the <strong>lower dispenser chute</strong> below the screen.
          </p>

          {/* Dispensed Summary Box */}
          <div
            className="mt-7 mb-8 p-5 rounded-xl border text-left flex flex-wrap items-center justify-between gap-4"
            style={{
              backgroundColor: THEME_CONFIG.primaryLight,
              borderColor: THEME_CONFIG.primaryBorder,
            }}
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: THEME_CONFIG.primary }}>
                Dispensed Prescription
              </div>
              <div className="text-xl font-bold mt-0.5" style={{ color: THEME_CONFIG.textPrimary }}>
                {prescription.medicineName} ({prescription.strength})
              </div>
              <div className="text-sm mt-0.5" style={{ color: THEME_CONFIG.textSecondary }}>
                Prescribed by {prescription.doctor}
              </div>
            </div>

            <div className="px-4 py-2 rounded-lg bg-white border text-sm font-semibold" style={{ borderColor: THEME_CONFIG.primaryBorder, color: THEME_CONFIG.primary }}>
              Chute Unlocked
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {remainingAvailableCount > 0 && (
              <button
                type="button"
                onClick={onBackToPrescriptions}
                className="w-full sm:flex-1 h-14 rounded-xl border bg-white font-semibold text-base hover:bg-emerald-50/50 transition cursor-pointer"
                style={{
                  borderColor: THEME_CONFIG.borderSubtle,
                  color: THEME_CONFIG.textPrimary,
                }}
              >
                PICK UP ANOTHER ({remainingAvailableCount} LEFT)
              </button>
            )}

            <button
              type="button"
              onClick={onDoneLogout}
              className="w-full sm:flex-1 h-14 rounded-xl text-white font-semibold text-base md:text-lg tracking-wide shadow-sm hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
              style={{ backgroundColor: THEME_CONFIG.primary }}
            >
              DONE & LOGOUT
            </button>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center text-xs" style={{ color: THEME_CONFIG.textMuted }}>
        Thank you for using automated prescription pickup • Session clears automatically upon logout
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * 5. MAIN APPLICATION SHELL (16:9 TOUCHSCREEN KIOSK VIEWPORT)
 * ============================================================================
 */
export default function App() {
  // Navigation flow states: 'WELCOME' | 'LOGIN' | 'DASHBOARD' | 'CONFIRM' | 'DISPENSING' | 'COLLECTED'
  const [screen, setScreen] = useState('WELCOME');

  // Active authenticated demo patient
  const [currentPatient, setCurrentPatient] = useState(null);

  // Currently selected prescription for confirmation/dispensing
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  // Track dispensed prescription IDs during the current demo session
  const [dispensedIds, setDispensedIds] = useState([]);

  // Configurable prescription availability window (default: 14 days)
  const [availabilityDays, setAvailabilityDays] = useState(DEFAULT_AVAILABILITY_DAYS);

  // Reference date used to calculate expiration statuses
  const [referenceDateStr] = useState(DEMO_REFERENCE_DATE_ISO);

  // Handlers
  const handleStartFromWelcome = () => {
    setScreen('LOGIN');
  };

  const handleLoginSuccess = (patient) => {
    setCurrentPatient(patient);
    setDispensedIds([]);
    setSelectedPrescription(null);
    setScreen('DASHBOARD');
  };

  const handleSelectPrescription = (rx) => {
    setSelectedPrescription(rx);
    setScreen('CONFIRM');
  };

  const handleConfirmDispense = () => {
    setScreen('DISPENSING');
  };

  const handleDispenseComplete = () => {
    if (selectedPrescription && !dispensedIds.includes(selectedPrescription.id)) {
      setDispensedIds((prev) => [...prev, selectedPrescription.id]);
    }
    setScreen('COLLECTED');
  };

  const handleLogoutAndReset = () => {
    setCurrentPatient(null);
    setSelectedPrescription(null);
    setDispensedIds([]);
    setScreen('WELCOME');
  };

  // Calculate remaining selectable prescriptions for the Collection screen
  const remainingAvailableCount = useMemo(() => {
    if (!currentPatient) return 0;
    return currentPatient.prescriptions.filter((rx) => {
      const isDispensed = dispensedIds.includes(rx.id);
      const status = computePrescriptionStatus(rx, availabilityDays, referenceDateStr, isDispensed);
      return status.canSelect;
    }).length;
  }, [currentPatient, dispensedIds, availabilityDays, referenceDateStr]);

  return (
    <div className="min-h-screen w-full bg-[#111815] flex flex-col items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto font-sans antialiased">
      {/* Custom Subtle Pulse Keyframes for Welcome Screen */}
      <style>{`
        @keyframes kioskPulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.78;
            transform: scale(1.025);
          }
        }
        .welcome-pulse {
          animation: kioskPulse 3.2s ease-in-out infinite;
        }
      `}</style>

      {/* 16:9 Landscape Touchscreen Kiosk Frame */}
      <div
        className="w-full min-h-screen sm:min-h-[640px] sm:aspect-video max-w-[1440px] sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative flex flex-col my-auto"
        style={{ backgroundColor: THEME_CONFIG.surface }}
      >
        {screen === 'WELCOME' && (
          <WelcomeScreen
            onStart={handleStartFromWelcome}
            referenceDateStr={referenceDateStr}
          />
        )}

        {screen === 'LOGIN' && (
          <PatientLoginScreen
            onBack={() => setScreen('WELCOME')}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        {screen === 'DASHBOARD' && currentPatient && (
          <ActivePrescriptionsScreen
            patient={currentPatient}
            dispensedIds={dispensedIds}
            availabilityDays={availabilityDays}
            setAvailabilityDays={setAvailabilityDays}
            referenceDateStr={referenceDateStr}
            onSelectPrescription={handleSelectPrescription}
            onLogout={handleLogoutAndReset}
            onResetDemo={handleLogoutAndReset}
          />
        )}

        {screen === 'CONFIRM' && currentPatient && selectedPrescription && (
          <ConfirmPrescriptionScreen
            patient={currentPatient}
            prescription={selectedPrescription}
            onBack={() => setScreen('DASHBOARD')}
            onConfirm={handleConfirmDispense}
          />
        )}

        {screen === 'DISPENSING' && selectedPrescription && (
          <DispensingProgressScreen
            prescription={selectedPrescription}
            onDispenseComplete={handleDispenseComplete}
          />
        )}

        {screen === 'COLLECTED' && currentPatient && selectedPrescription && (
          <CollectionConfirmationScreen
            patient={currentPatient}
            prescription={selectedPrescription}
            remainingAvailableCount={remainingAvailableCount}
            onBackToPrescriptions={() => {
              setSelectedPrescription(null);
              setScreen('DASHBOARD');
            }}
            onDoneLogout={handleLogoutAndReset}
          />
        )}
      </div>
    </div>
  );
}