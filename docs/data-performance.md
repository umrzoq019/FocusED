# Data loading and reading — current continuation

The newer GitHub release already includes route-scoped data loading, concurrent request deduplication, a bounded metadata catalog, selected-unit lesson fetching and scoped realtime invalidation. Those upstream changes were retained during integration; the interrupted October workspace was not used to replace newer tools or course data.

This continuation preserves cache invalidation on membership/enrollment changes and improves the public path through topic search, original sample lessons and static resource pages. Full original teaching is now visible when opening a lesson; guided sections remain available. These changes address content access and usability. They do not establish elapsed-time or capacity parity with Khan Academy, Save My Exams, Engnovate or OnePrep.

Selected-unit materials, questions and permitted flashcards are read in ordered 500-row pages. Growing banks therefore continue beyond the normal REST response cap. Partial pages are not published after a failure; retry starts a complete read, and navigation or account changes cancel every pending page. This preserves full content rather than treating a truncated response as an empty or complete course.

Run `npm run test:performance` for controlled provider/cache regression checks. Use actual device/network/cache conditions and field Core Web Vitals before making speed comparisons. Earlier fixture request counts from the unmerged October prototype are historical and are not measurements of this integrated release.

A read-only database inspection during the earlier prototype reported multiple-permissive-policy warnings, unused-index information notices and disabled leaked-password protection. None justifies blindly removing indexes or weakening policies. Database configuration changes require their own authorization-equivalence and workload checks; this continuation adds content without changing RLS or authentication settings.
