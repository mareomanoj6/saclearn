export interface CourseItem {
  id: string
  code: string
  title: string
  semester: string
  scheme: string
  credits: number
  category: string
  status: 'live' | 'development' | 'planned'
  description: string
  route: string
  accentColor: string
  tags: string[]
  metrics?: {
    modules: number
    topics: number
    visualizers: number
  }
}

export const COURSES: CourseItem[] = [
  {
    id: 'atp',
    code: 'UCEST105',
    title: 'Algorithmic Thinking with Python',
    semester: 'S1 / S2',
    scheme: 'KTU 2024 Scheme',
    credits: 4,
    category: 'Computer Science & Engineering',
    status: 'live',
    description: 'Comprehensive KTU curriculum coverage with in-browser Python execution, visual recursion traces, flashcards, and exam-mapped previous year solutions.',
    route: '/courses/atp/',
    accentColor: '#2563eb',
    tags: ['Python', 'Algorithms', 'Interactive Visualizers', 'PYQ Analysis'],
    metrics: {
      modules: 4,
      topics: 16,
      visualizers: 14
    }
  },
  {
    id: 'dsa',
    code: 'PCCST303 & PCEOT303',
    title: 'Data Structures & Algorithms (Atlas)',
    semester: 'S3',
    scheme: 'KTU 2024 Scheme',
    credits: 4,
    category: 'Computer Science & Engineering',
    status: 'live',
    description: 'Atlas: Data structures and algorithms explained with step-by-step visual simulations, asymptotic complexity analyzers, and C code execution.',
    route: '/courses/dsa/',
    accentColor: '#059669',
    tags: ['Trees & Graphs', 'Visual Simulations', 'Memory Allocation', 'C Code', 'Sorting'],
    metrics: {
      modules: 5,
      topics: 24,
      visualizers: 18
    }
  },
  {
    id: 'daa',
    code: 'PCCST502',
    title: 'Design and Analysis of Algorithms',
    semester: 'S5',
    scheme: 'KTU 2024 Scheme',
    credits: 4,
    category: 'Computer Science & Engineering',
    status: 'live',
    description: 'Interactive algorithm benches, asymptotic growth comparisons, loop step calculators, and syllabus-synchronized mock examinations. Master dynamic programming, greedy paradigms, and complexity bounds by watching algorithms execute step by step.',
    route: '/courses/daa/',
    accentColor: '#7c3aed',
    tags: ['Algorithm Benches', 'Asymptotic Proofs', 'Dynamic Programming', 'Loop Analysis', 'Mock Exams'],
    metrics: {
      modules: 5,
      topics: 28,
      visualizers: 20
    }
  },
  {
    id: 'gamat101',
    code: 'GAMAT101',
    title: 'Mathematics for Information Science – I',
    semester: 'S1',
    scheme: 'KTU 2024 Scheme',
    credits: 3,
    category: 'Mathematics & Foundations',
    status: 'live',
    description: 'Master Differential Calculus, Multivariable Systems, Gradients, and Linear Programming through interactive KaTeX notes, automatic f(x) → f\'(x) graphing, graphical LPP solvers, and curated KTU university question papers.',
    route: '/courses/gamat101/',
    accentColor: '#d97706',
    tags: ['Calculus', 'Multivariable', 'Graph & LPP Lab', 'KaTeX Notes', 'PYQ Papers'],
    metrics: {
      modules: 4,
      topics: 49,
      visualizers: 6
    }
  },
  {
    id: 'oop',
    code: 'PBCST304 & PBEOT404',
    title: 'Object-Oriented Programming (Java)',
    semester: 'S3',
    scheme: 'KTU 2024 Scheme',
    credits: 4,
    category: 'Computer Science & Engineering',
    status: 'live',
    description: 'Interactive OOP notes, animations, slides, flashcards, quizzes, and an in-browser Java compiler covering classes, inheritance, polymorphism, exception handling, and multithreading.',
    route: '/courses/oop/',
    accentColor: '#dc2626',
    tags: ['Java', 'In-Browser Compiler', 'OOP Animations', 'Flashcards & Quizzes']
  },
  {
    id: 'deld',
    code: 'GAEST305 & PBEOT304',
    title: 'Digital Electronics and Logic System Design',
    semester: 'S3',
    scheme: 'KTU 2024 Scheme',
    credits: 4,
    category: 'Computer Science & Engineering',
    status: 'live',
    description: 'Number systems, logic gates, Karnaugh maps, MSI combinational blocks, flip-flops, and finite state machines with interactive circuit simulations and an in-browser Verilog runner.',
    route: '/courses/deld/',
    accentColor: '#0d9488',
    tags: ['Logic Gates & K-Maps', 'Flip-Flops & FSMs', 'Circuit Simulations', 'In-Browser Verilog']
  }
]
