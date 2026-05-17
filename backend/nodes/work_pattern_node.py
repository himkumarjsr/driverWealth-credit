# backend/nodes/work_pattern_node.py
"""
WORK PATTERN ANALYSIS NODE
Analyses HOW the driver works — discipline, consistency, peak hours.
This is UNSTRUCTURED intelligence. Platform data banks never see.

To add this node to the pipeline:
  1. This file — done
  2. Register in credit_orchestrator.py — see STEP 6.2
  3. Add work pattern data to drivers.py — see STEP 6.3
  4. Display in LoanAssessmentPage.jsx — see STEP 6.4
"""
from .base_node import NodeOutput

class WorkPatternNode:
    name        = "Work Pattern Analysis"
    icon        = "📅"
    description = "Analyses working discipline, consistency, and peak-hour behaviour"

    def analyze(self, driver: dict, loan: dict) -> NodeOutput:
        u        = driver.get("unstructured", {})
        pl       = u.get("platform_signals", {})
        wp       = u.get("work_patterns", {})  # new data field we will add

        insights  = []
        risks     = []
        positives = []

        # ── Peak hour analysis ──────────────────────────────────────
        peak_pct = pl.get("peak_hour_availability_pct", 0)
        if peak_pct >= 80:
            positives.append(
                f"Works peak hours {peak_pct}% of the time — actively maximising income"
            )
        elif peak_pct >= 60:
            insights.append(
                f"Moderate peak-hour presence {peak_pct}% — some income optimisation"
            )
        else:
            risks.append(
                f"Low peak-hour presence {peak_pct}% — may indicate side employment or inconsistency"
            )

        # ── Cancellation discipline ─────────────────────────────────
        cancel = pl.get("cancellation_rate_pct", 0)
        if cancel < 4:
            positives.append(
                f"Cancellation rate {cancel}% — well below platform average of 4%"
            )
        elif cancel < 10:
            insights.append(f"Cancellation rate {cancel}% — slightly above average")
        else:
            risks.append(
                f"High cancellation {cancel}% — {cancel/4:.1f}x platform average. "
                f"Suggests unreliable availability or income estimation issues."
            )

        # ── Rating trend ────────────────────────────────────────────
        rating = pl.get("rating", 0)
        trips  = pl.get("total_trips", 0)
        if rating >= 4.8:
            positives.append(
                f"Exceptional rating {rating} maintained over {trips:,} trips"
            )
        elif rating >= 4.5:
            positives.append(f"Good rating {rating} over {trips:,} trips")
        else:
            risks.append(
                f"Rating {rating} is below top tier — may indicate service issues"
            )

        # ── Work pattern data (new field) ───────────────────────────
        if wp:
            avg_days = wp.get("avg_working_days_per_month", 0)
            if avg_days >= 25:
                positives.append(
                    f"Works {avg_days} days/month on average — highly committed"
                )
            elif avg_days >= 20:
                insights.append(f"Works {avg_days} days/month — regular but not intensive")
            else:
                risks.append(
                    f"Only {avg_days} working days/month — may be part-time or inconsistent"
                )

            longest_streak = wp.get("longest_active_streak_days", 0)
            if longest_streak >= 20:
                positives.append(
                    f"Longest active streak: {longest_streak} consecutive days — strong discipline"
                )

            # Gap analysis
            unexplained_gaps = wp.get("unexplained_gaps", [])
            explained_gaps   = wp.get("explained_gaps", [])
            if unexplained_gaps:
                risks.append(
                    f"{len(unexplained_gaps)} unexplained income gap(s) detected: "
                    + "; ".join(unexplained_gaps[:2])
                )
            if explained_gaps:
                insights.append(
                    f"{len(explained_gaps)} income gap(s) with explanation: "
                    + "; ".join(explained_gaps[:2])
                )

            # Morning vs evening pattern
            morning_pct = wp.get("morning_shift_pct", 0)
            evening_pct = wp.get("evening_shift_pct", 0)
            if morning_pct > 60:
                insights.append(
                    f"Primarily morning driver ({morning_pct}%) — consistent schedule"
                )
            elif evening_pct > 60:
                insights.append(
                    f"Primarily evening driver ({evening_pct}%) — consistent schedule"
                )

        # ── Account age context ─────────────────────────────────────
        age_months = pl.get("account_age_months", 0)
        if age_months >= 24:
            positives.append(
                f"Established driver: {age_months} months on platform — proven reliability"
            )
        elif age_months >= 12:
            insights.append(
                f"Platform age: {age_months} months — moderate history"
            )
        else:
            risks.append(
                f"New driver: only {age_months} months — insufficient history for reliable assessment"
            )

        # ── Alert response (work engagement indicator) ──────────────
        alert_resp = pl.get("alert_responses_of_21", 0)
        resp_rate  = alert_resp / 21
        if resp_rate >= 0.85:
            positives.append(
                f"Alert response: {alert_resp}/21 ({resp_rate*100:.0f}%) — "
                f"highly engaged with financial guidance"
            )
        elif resp_rate >= 0.5:
            insights.append(
                f"Alert response: {alert_resp}/21 ({resp_rate*100:.0f}%) — moderate engagement"
            )
        else:
            risks.append(
                f"Alert response: {alert_resp}/21 ({resp_rate*100:.0f}%) — "
                f"low engagement with financial guidance. Platform average: 45%."
            )

        # ── Overall risk score ──────────────────────────────────────
        risk_score = 0.0
        if cancel > 10: risk_score += 0.3
        if peak_pct < 50: risk_score += 0.2
        if rating < 4.5: risk_score += 0.2
        if age_months < 6: risk_score += 0.3
        if resp_rate < 0.4: risk_score += 0.2
        risk_score = min(1.0, risk_score)

        # Confidence based on data completeness
        confidence = 0.6 if not wp else 0.85

        # ── Raw text for LLM ────────────────────────────────────────
        raw = (
            f"WORK PATTERN ANALYSIS:\n"
            f"Platform age: {age_months} months | Total trips: {trips:,} | Rating: {rating}\n"
            f"Peak hours: {peak_pct}% | Cancellation rate: {cancel}%\n"
            f"Alert response: {alert_resp}/21 ({resp_rate*100:.0f}%)\n"
        )
        if wp:
            raw += (
                f"Avg working days/month: {wp.get('avg_working_days_per_month',0)}\n"
                f"Longest streak: {wp.get('longest_active_streak_days',0)} days\n"
                f"Unexplained gaps: {wp.get('unexplained_gaps',[])}\n"
                f"Explained gaps: {wp.get('explained_gaps',[])}\n"
            )

        return NodeOutput(
            node_name        = self.name,
            node_icon        = self.icon,
            node_description = self.description,
            insights         = insights,
            risk_indicators  = risks,
            positive_signals = positives,
            confidence       = confidence,
            risk_score       = risk_score,
            data_type        = "unstructured",
            metadata         = {
                "peak_pct": peak_pct,
                "cancel":   cancel,
                "rating":   rating,
                "age_months": age_months,
                "resp_rate": resp_rate,
            },
            raw_text_for_llm = raw,
        )