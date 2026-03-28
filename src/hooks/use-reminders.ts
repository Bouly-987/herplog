"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase";

export interface Reminder {
  id: string;
  user_id: string;
  reptile_id: string | null;
  type: "feeding" | "supplement" | "cleaning" | "vet" | "other";
  title: string;
  description: string | null;
  frequency: "daily" | "weekly" | "biweekly" | "monthly" | "custom" | null;
  next_due: string | null;
  is_active: boolean;
  created_at: string;
}

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchReminders = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("reminders")
      .select("*")
      .order("next_due", { ascending: true });

    if (!error) setReminders(data || []);
    setLoading(false);
  }, []);

  const addReminder = async (
    reminder: Omit<Reminder, "id" | "user_id" | "created_at">
  ) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("reminders")
      .insert({ ...reminder, user_id: user.id })
      .select()
      .single();

    if (error) throw error;
    setReminders((prev) => [...prev, data]);
    return data;
  };

  const toggleReminder = async (id: string, isActive: boolean) => {
    const { error } = await supabase
      .from("reminders")
      .update({ is_active: isActive })
      .eq("id", id);

    if (error) throw error;
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, is_active: isActive } : r))
    );
  };

  const deleteReminder = async (id: string) => {
    const { error } = await supabase.from("reminders").delete().eq("id", id);
    if (error) throw error;
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const getOverdue = useCallback(() => {
    const now = new Date().toISOString().split("T")[0];
    return reminders.filter(
      (r) => r.is_active && r.next_due && r.next_due < now
    );
  }, [reminders]);

  const getUpcoming = useCallback(() => {
    const now = new Date().toISOString().split("T")[0];
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
    return reminders.filter(
      (r) =>
        r.is_active && r.next_due && r.next_due >= now && r.next_due <= nextWeek
    );
  }, [reminders]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  return {
    reminders,
    loading,
    fetchReminders,
    addReminder,
    toggleReminder,
    deleteReminder,
    getOverdue,
    getUpcoming,
  };
}
