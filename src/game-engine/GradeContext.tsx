import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ALL_GRADES,
  inferGradesFromClassName,
  type GradeLevel,
} from '../types/curriculum';
import { useAdmin } from './AdminContext';

const ACTIVE_GRADE_STORAGE_KEY = 'eq_active_grade_v1';

function readStoredGrade(): GradeLevel {
  try {
    const raw = window.localStorage.getItem(ACTIVE_GRADE_STORAGE_KEY);
    if (raw === '5') return 5;
    return 4;
  } catch {
    return 4;
  }
}

function writeStoredGrade(grade: GradeLevel): void {
  try {
    window.localStorage.setItem(ACTIVE_GRADE_STORAGE_KEY, String(grade));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export interface GradeContextValue {
  activeGrade: GradeLevel;
  availableGrades: GradeLevel[];
  canSwitchGrade: boolean;
  canAccessGrade: (grade: GradeLevel) => boolean;
  setActiveGrade: (grade: GradeLevel) => void;
}

const GradeContext = createContext<GradeContextValue | null>(null);

export const GradeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin, isGuestMode, currentStudent, siteConfig } = useAdmin();
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(() => readStoredGrade());

  // Determine which grades the current user is allowed to access
  const availableGrades = useMemo<GradeLevel[]>(() => {
    // Admins always see both grades so they can configure, edit, and preview Grade 4 & Grade 5
    if (isAdmin) {
      return [...ALL_GRADES];
    }

    const globallyEnabled: GradeLevel[] =
      Array.isArray(siteConfig.enabledGrades) && siteConfig.enabledGrades.length > 0
        ? siteConfig.enabledGrades.filter((g): g is GradeLevel => g === 4 || g === 5)
        : [4, 5];

    if (isGuestMode) {
      const guestGrades =
        Array.isArray(siteConfig.guestAllowedGrades) && siteConfig.guestAllowedGrades.length > 0
          ? siteConfig.guestAllowedGrades.filter((g): g is GradeLevel => g === 4 || g === 5)
          : [4];
      const intersection = globallyEnabled.filter((g) => guestGrades.includes(g));
      return intersection.length > 0 ? intersection : [globallyEnabled[0] ?? 4];
    }

    if (currentStudent) {
      const explicitGrades =
        Array.isArray(currentStudent.allowedGrades) && currentStudent.allowedGrades.length > 0
          ? currentStudent.allowedGrades.filter((g): g is GradeLevel => g === 4 || g === 5)
          : null;

      const studentGrades = explicitGrades ?? inferGradesFromClassName(currentStudent.className);
      const intersection = globallyEnabled.filter((g) => studentGrades.includes(g));
      return intersection.length > 0 ? intersection : [globallyEnabled[0] ?? 4];
    }

    return globallyEnabled.length > 0 ? globallyEnabled : [4];
  }, [isAdmin, isGuestMode, currentStudent, siteConfig.enabledGrades, siteConfig.guestAllowedGrades]);

  // Effective active grade always stays within availableGrades
  const activeGrade: GradeLevel = availableGrades.includes(selectedGrade)
    ? selectedGrade
    : availableGrades[0] ?? 4;

  // Sync localStorage when auto-adjusted to an allowed grade
  useEffect(() => {
    if (activeGrade !== selectedGrade) {
      setSelectedGrade(activeGrade);
      writeStoredGrade(activeGrade);
    }
  }, [activeGrade, selectedGrade]);

  const setActiveGrade = useCallback(
    (grade: GradeLevel) => {
      if (!availableGrades.includes(grade)) return;
      setSelectedGrade(grade);
      writeStoredGrade(grade);
    },
    [availableGrades]
  );

  const canAccessGrade = useCallback(
    (grade: GradeLevel) => availableGrades.includes(grade),
    [availableGrades]
  );

  const value = useMemo<GradeContextValue>(
    () => ({
      activeGrade,
      availableGrades,
      canSwitchGrade: availableGrades.length > 1,
      canAccessGrade,
      setActiveGrade,
    }),
    [activeGrade, availableGrades, canAccessGrade, setActiveGrade]
  );

  return <GradeContext.Provider value={value}>{children}</GradeContext.Provider>;
};

export function useGrade(): GradeContextValue {
  const ctx = useContext(GradeContext);
  if (!ctx) {
    throw new Error('useGrade must be used within a GradeProvider');
  }
  return ctx;
}
