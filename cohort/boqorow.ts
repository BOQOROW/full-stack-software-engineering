interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const me: CohortMember = {
  name: "Boqorow",
  location: "Nairobi, Kenya",
  goals: [
    "build full stack apps with TypeScript",
    "get comfortable with the Git workflow",
    "ship real projects for my portfolio",
  ],
  githubUrl: "https://github.com/BOQOROW",
};

function introduce(member: CohortMember): string {
  return `Hi, I'm ${member.name} from ${member.location}, and my goals are to ${member.goals.join(", ")}.`;
}

console.log(introduce(me));