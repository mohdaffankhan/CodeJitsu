/**
 * Dataset generator for the "company" database. generate(0) is the sample;
 * other seeds vary headcount, salaries (on a coarse grid, so ties happen),
 * reporting lines and NULLs.
 */
import { addDays, date, insert, rng, SqlLiteral, syncSequence } from "../../lib/gen";

const FIRST = [
  "Ada", "Bruno", "Carmen", "Dev", "Eun", "Felix", "Grace", "Hiro", "Ines", "Jamal", "Kira", "Luis", "Maya", "Nikhil",
  "Olga", "Pablo", "Rina", "Sofia", "Theo", "Uma", "Victor", "Wanda", "Yara", "Zane", "Anya", "Bilal",
];
const LAST = [
  "Lovelace", "Costa", "Ortiz", "Mehta", "Park", "Wagner", "Hopper", "Yamada", "Moreau", "Reed", "Sato", "Alvarez",
  "Iyer", "Petrova", "Ng", "Brooks", "Dubois", "Khan",
];
const DEPARTMENTS: [string, string, number][] = [
  ["Engineering", "Berlin", 1_200_000],
  ["Data", "Bengaluru", 600_000],
  ["Design", "Lisbon", 300_000],
  ["Sales", "New York", 500_000],
  ["People", "Berlin", 200_000],
  ["Support", "Manila", 250_000],
];
const TITLES: Record<string, string[]> = {
  Engineering: ["Software Engineer", "Senior Engineer", "Staff Engineer"],
  Data: ["Data Analyst", "Data Engineer", "Data Scientist"],
  Design: ["Product Designer", "UX Researcher"],
  Sales: ["Account Executive", "Sales Rep"],
  People: ["Recruiter", "HR Partner"],
  Support: ["Support Engineer", "Support Lead"],
};
const PROJECTS = [
  "Atlas", "Beacon", "Comet", "Dynamo", "Ember", "Falcon", "Granite", "Harbor", "Ion", "Juniper", "Kite", "Lumen",
];
const ROLES = ["Lead", "Developer", "Developer", "Analyst", "Reviewer"];

export function generate(seed: number): string {
  const r = rng(2000 + seed);
  const deptCount = seed === 0 ? 5 : r.int(4, 6);
  const staff = seed === 0 ? 20 : r.int(14, 26);

  const departments: SqlLiteral[][] = DEPARTMENTS.slice(0, deptCount).map(([name, loc, budget], i) => [
    i + 1,
    name,
    loc,
    seed === 0 ? budget : budget + r.int(-2, 4) * 50_000,
  ]);
  // The last department has no employees in some datasets (useful for LEFT JOIN problems).
  const staffed = r.chance(0.5) || seed === 0 ? deptCount - 1 : deptCount;

  const used = new Set<string>();
  const employees: SqlLiteral[][] = [];
  const heads = new Map<number, number>();
  for (let id = 1; id <= staff; id++) {
    let first = "";
    let last = "";
    do {
      first = r.pick(FIRST);
      last = r.pick(LAST);
    } while (used.has(`${first} ${last}`));
    used.add(`${first} ${last}`);

    let dept: number | null;
    let manager: number | null;
    let title: string;
    let salary: number;
    if (id === 1) {
      dept = null;
      manager = null;
      title = "CEO";
      salary = 250_000;
    } else if (id <= staffed + 1) {
      // One head per staffed department, reporting to the CEO.
      dept = id - 1;
      manager = 1;
      heads.set(dept, id);
      title = `Head of ${DEPARTMENTS[dept - 1][0]}`;
      salary = r.int(26, 34) * 5_000;
    } else {
      dept = r.chance(0.08) ? null : r.int(1, staffed);
      manager = dept === null ? 1 : r.chance(0.75) ? heads.get(dept)! : r.int(2, id - 1);
      const titles = dept === null ? ["Intern"] : TITLES[DEPARTMENTS[dept - 1][0]];
      title = r.pick(titles);
      salary = r.int(10, 30) * 5_000;
    }
    const hire = addDays("2016-03-01", r.int(0, 3200));
    const bonus = title === "CEO" ? 20 : r.chance(0.35) ? null : r.pick([5, 7.5, 10, 12.5]);
    const email = `${first}.${last}@kumite.dev`.toLowerCase();
    employees.push([id, first, last, email, dept, manager, title, salary, date(hire), bonus]);
  }

  const projectCount = seed === 0 ? 8 : r.int(5, 11);
  const projects: SqlLiteral[][] = [];
  for (let id = 1; id <= projectCount; id++) {
    const start = addDays("2022-01-10", r.int(0, 1000));
    const end = r.chance(0.45) ? date(addDays(start, r.int(60, 500))) : null;
    projects.push([id, PROJECTS[id - 1], r.int(1, deptCount), date(start), end, r.int(4, 40) * 25_000]);
  }

  const assignments: SqlLiteral[][] = [];
  for (const e of employees) {
    const id = e[0] as number;
    if (id === 1 || r.chance(0.15)) continue; // some people are on no project
    for (const pid of r.sample(
      projects.map((p) => p[0] as number),
      r.int(1, 3)
    )) {
      assignments.push([id, pid, r.pick(ROLES), r.int(2, 40) * 10]);
    }
  }

  const history: SqlLiteral[][] = [];
  for (const e of employees) {
    const id = e[0] as number;
    const current = e[7] as number;
    const hire = (e[8] as { iso: string }).iso;
    const raises = r.int(0, 3);
    let salary = current - raises * 5_000;
    let at = hire;
    history.push([id, date(at), salary]);
    for (let k = 0; k < raises; k++) {
      at = addDays(at, r.int(200, 500));
      salary += 5_000;
      history.push([id, date(at), salary]);
    }
  }

  return [
    insert("departments", ["id", "name", "location", "budget"], departments),
    syncSequence("departments"),
    insert(
      "employees",
      ["id", "first_name", "last_name", "email", "department_id", "manager_id", "job_title", "salary", "hire_date", "bonus_pct"],
      employees
    ),
    syncSequence("employees"),
    insert("projects", ["id", "name", "department_id", "start_date", "end_date", "budget"], projects),
    syncSequence("projects"),
    insert("assignments", ["employee_id", "project_id", "role", "hours"], assignments),
    insert("salary_history", ["employee_id", "effective_date", "salary"], history),
  ].join("");
}
