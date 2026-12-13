# Leftover features (after J1–J5, 2026-12-13)

Everything requested for J1–J5 and the company portal changes works and is tested. These are
smaller follow-ups found while building it, for a later update.

1. **Edit notifications are per field, not per diff.** Applicants are told *which* fields changed
   (e.g. "deadline, location"), not the old and new values.
2. **Re-scoring after a posting changes.** Applicants who already finished keep the match and score
   from the version of the job description they applied to; changing the requirements does not
   re-run their resume match. A "re-match all applicants" button would help.
3. **Company stage changes after an AI decision.** The company can move anyone to any stage (e.g. a
   Failed candidate to Interview). This is deliberate (people make hiring decisions), but the
   candidate's report still shows the AI's original reason. A note field explaining the override
   would make the record clearer.
4. **Skill Analyser practice link.** "Practice X in the Skill Analyser" opens the Skill Analyser;
   it does not pre-select skill X yet.
5. **Insights refresh.** AI suggestions are recomputed when the company opens Hiring Analytics and
   on each candidate event (notification). There is no daily digest.
6. **Sign-in codes on more than one API instance.** Wrong-attempt counts and "code already used"
   are kept in the API's memory. That is fine on one Render instance. When scaling out, move them to
   a table (or Redis) so every instance shares them.
7. **Accounts made before email-first sign-in.** Old demo accounts already in a Supabase project
   (e.g. `student@hireme.ai`, `company@hireme.ai`) are no longer created. Existing ones stay until
   they are deleted under Supabase > Authentication > Users. That deletion is not automated.
