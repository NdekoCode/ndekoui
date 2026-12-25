export const PRODUCT_NAME = 'Lanternby';

export const CREATE_MS = 1100;

export type RoleId = 'teach' | 'learn' | 'school';

export type Role = {
  id: RoleId;
  label: string;
  line: string;
  formTitle: string;
  detailLabel: string;
  detailPlaceholder: string;
  detailProblem: string;
  choiceLabel: string;
  choices: string[];
  submitLabel: string;
  doneLine: string;
};

export const ROLES: Role[] = [
  {
    id: 'teach',
    label: 'I teach',
    line: 'Plan lessons, hand out work and read answers in one place.',
    formTitle: 'Set up your classroom',
    detailLabel: 'Class name',
    detailPlaceholder: 'Year 9 Biology',
    detailProblem: 'Name your first class',
    choiceLabel: 'Who do you teach?',
    choices: ['Ages 5 to 10', 'Ages 11 to 15', 'Ages 16 to 18', 'Adults'],
    submitLabel: 'Open my classroom',
    doneLine:
      'Your classroom is open. Share its code when you are ready for students.',
  },
  {
    id: 'learn',
    label: 'I am learning',
    line: 'Join a class with a code, or study on your own.',
    formTitle: 'Join your class',
    detailLabel: 'Class code',
    detailPlaceholder: 'FERN-27',
    detailProblem: 'Enter the code your teacher gave you',
    choiceLabel: 'How much time do you have each day?',
    choices: ['10 minutes', '20 minutes', '40 minutes'],
    submitLabel: 'Join the class',
    doneLine:
      'Your teacher can see that you joined. Your first lesson is ready.',
  },
  {
    id: 'school',
    label: 'I run a school',
    line: 'Bring every teacher, class and timetable together.',
    formTitle: 'Register your school',
    detailLabel: 'School name',
    detailPlaceholder: 'Alder Vale School',
    detailProblem: 'Enter the name of your school',
    choiceLabel: 'How many students?',
    choices: ['Up to 200', '201 to 800', 'More than 800'],
    submitLabel: 'Register the school',
    doneLine:
      'The school is registered. Teachers can join with their school email.',
  },
];
