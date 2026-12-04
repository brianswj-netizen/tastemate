"use client";

import { useCallback, useEffect, useState } from "react";
import {
  bumpInteraction,
  endActiveDiningSession,
  enrichActiveSession,
  getOrderItems,
  ingestAnalysis,
  loadActiveDiningSession,
  loadProfile,
  loadUiPreferences,
  setFocusedItem,
  setOrderItemQuantity,
  setSessionRecommendMode,
  startOrGetDiningSession,
  toggleCompareItem,
  toggleOrderItem,
} from "@/lib/storage/demo-store";
import { buildZeroPromptBoard, scoreMapForSession } from "@/services/zero-prompt";
import type {
  DiningSession,
  MenuAnalysis,
  RecommendMode,
  ScoredRecommendation,
  UserProfile,
  UserUiPreferences,
  ZeroPromptBoard,
} from "@/types";

export function useDiningSession() {
  const [session, setSession] = useState<DiningSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [uiPrefs, setUiPrefs] = useState<UserUiPreferences | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setSession(loadActiveDiningSession());
    setProfile(loadProfile());
    setUiPrefs(loadUiPreferences());
  }, []);

  useEffect(() => {
    refresh();
    setHydrated(true);
  }, [refresh]);

  const board: ZeroPromptBoard | null =
    session && profile
      ? buildZeroPromptBoard(session, profile)
      : null;

  const scores: Map<string, ScoredRecommendation> =
    session && profile ? scoreMapForSession(session, profile) : new Map();

  const analyzeSample = useCallback(async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/menu/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ useSample: true }),
      });
      const data = (await res.json()) as { analysis?: MenuAnalysis; error?: string };
      if (!res.ok || !data.analysis) throw new Error(data.error ?? "Failed");
      const next = ingestAnalysis(data.analysis);
      setSession(next);
      // progressive enrichment stage
      window.setTimeout(() => {
        const enriched = enrichActiveSession();
        if (enriched) setSession({ ...enriched });
      }, 600);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const analyzeUpload = useCallback(async (file: File) => {
    setAnalyzing(true);
    setError(null);
    try {
      const base64 = await fileToDataUrl(file);
      const res = await fetch("/api/menu/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64 }),
      });
      const data = (await res.json()) as { analysis?: MenuAnalysis; error?: string };
      if (!res.ok || !data.analysis) throw new Error(data.error ?? "Failed");
      const next = ingestAnalysis(data.analysis);
      setSession(next);
      window.setTimeout(() => {
        const enriched = enrichActiveSession();
        if (enriched) setSession({ ...enriched });
      }, 800);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const toggleOrder = (id: string) => {
    bumpInteraction("recommendSelects");
    setSession(toggleOrderItem(id));
  };

  const setOrderQty = (id: string, qty: number) => {
    setSession(setOrderItemQuantity(id, qty));
  };

  const toggleCompare = (id: string) => {
    bumpInteraction("compareUses");
    setSession(toggleCompareItem(id));
  };

  const setMode = (mode: RecommendMode) => {
    setSession(setSessionRecommendMode(mode));
  };

  const focus = (id: string | null) => {
    setSession(setFocusedItem(id));
  };

  const endSession = () => {
    endActiveDiningSession();
    setSession(null);
  };

  const newSession = () => {
    setSession(startOrGetDiningSession({ forceNew: true }));
  };

  return {
    hydrated,
    session,
    profile,
    uiPrefs,
    board,
    scores,
    analyzing,
    error,
    orderItems: getOrderItems(session),
    refresh,
    analyzeSample,
    analyzeUpload,
    toggleOrder,
    setOrderQty,
    toggleCompare,
    setMode,
    focus,
    endSession,
    newSession,
  };
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
