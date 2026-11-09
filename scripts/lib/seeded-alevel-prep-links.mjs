import { createHash } from 'node:crypto';

const legacyUUID = value => {
  const hex = createHash('sha256').update('focused-curriculum:' + value).digest('hex').slice(0, 32);
  return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-4' + hex.slice(13, 16) + '-a' + hex.slice(17, 20) + '-' + hex.slice(20);
};

const seededCourses = [
  {
    course: 'course_alc_9701',
    subjectId: 'sub_alevel_chem',
    units: {
      csub_alc_01: 'unit_alc_atomic',
      csub_alc_02: 'unit_alc_bonding',
      csub_alc_03: 'unit_alc_states',
      csub_alc_04: 'unit_alc_energetics',
      csub_alc_05: 'unit_alc_electrochem',
      csub_alc_06: 'unit_alc_equilibria',
      csub_alc_07: 'unit_alc_kinetics',
      csub_alc_08: 'unit_alc_periodicity',
      csub_alc_09: 'unit_alc_organic',
    },
  },
  {
    course: 'course_alp_9702',
    subjectId: 'sub_alevel_phys',
    units: {
      csub_alp_01: 'unit_alp_quantities',
      csub_alp_02: 'unit_alp_kinematics',
      csub_alp_03: 'unit_alp_dynamics',
      csub_alp_04: 'unit_alp_energy',
      csub_alp_05: 'unit_alp_deformation',
      csub_alp_06: 'unit_alp_waves',
      csub_alp_07: 'unit_alp_electricity',
      csub_alp_08: 'unit_alp_circuits',
      csub_alp_09: 'unit_alp_particles',
    },
  },
];

export function buildSeededAlevelCoursePrepRows() {
  return seededCourses.map(row => ({ course_id: legacyUUID(row.course), subject_id: row.subjectId }));
}

/** Static browser-safe metadata for courses already seeded in Supabase. */
export function buildSeededAlevelPrepLinks() {
  return Object.fromEntries(seededCourses.map(row => [legacyUUID(row.course), {
    type: 'a-level',
    subjectId: row.subjectId,
    units: Object.fromEntries(Object.entries(row.units).map(([subtopic, unit]) => [legacyUUID(subtopic), unit])),
  }]));
}
