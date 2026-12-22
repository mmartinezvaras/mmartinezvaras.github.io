import { L } from '../core/i18n';

// Todo el contenido personal de la web vive aquí.
// Cada texto visible va en los dos idiomas: { es: '...', en: '...' }. Lo que no cambia
// (nombres propios, tecnologías, enlaces) puede ir como texto normal.
export const site = {
  name: 'Marcos María Martínez Varas',
  role: 'Junior Data Engineer',
  focus: { es: 'Big Data e IA generativa', en: 'Big Data and Generative AI' },
  tagline: { es: 'Convierto datos en decisiones.', en: 'I turn data into decisions.' },
  intro: {
    es: 'Técnico Superior en DAM con prácticas en Minsait (Indra Group) y estudiante del máster de FP en Big Data, IA aplicada e IA generativa de U-tad. He construido un lakehouse con PySpark y Delta Lake que detecta fraude, un pipeline en tiempo real con Kafka, HDFS y Hive, un modelo de riesgo de crédito explicable y un asistente con IA generativa que cita sus fuentes, y estoy aprendiendo COBOL para conectar los sistemas de siempre con la tecnología de hoy.',
    en: "Higher Technician in Multiplatform Application Development (DAM) with an internship at Minsait (Indra Group), currently studying a vocational Master's (máster de FP) in Big Data, Applied AI and Generative AI at U-tad. I've built a PySpark and Delta Lake lakehouse that detects fraud, a real-time pipeline with Kafka, HDFS and Hive, an explainable credit risk model and a generative AI assistant that cites its sources, and I'm learning COBOL to connect long-standing systems with today's technology.",
  },
  cv: 'Marcos_Maria_Martinez_Varas_BigData_IA.pdf',
  // Nombre con el que se guarda el CV al descargarlo
  cvFileName: 'Marcos_Maria_Martinez_Varas_BigData_IA.pdf',
  cvEn: 'Marcos_Maria_Martinez_Varas_BigData_IA_EN.pdf',
  cvEnFileName: 'Marcos_Maria_Martinez_Varas_BigData_IA_EN.pdf',
  location: { es: 'Madrid, España', en: 'Madrid, Spain' },
  seeking: {
    es: 'Busco prácticas o mi primer empleo como junior de datos (Data Engineer, BI o ETL), también en proyectos de IA generativa o modernización de sistemas.',
    en: "I'm looking for an internship or my first role as a junior data professional (Data Engineer, BI or ETL), and I'm also open to generative AI and legacy modernisation projects.",
  },
  availability: {
    es: 'Disponibilidad inmediata a jornada completa',
    en: 'Available immediately for full-time work',
  },
  email: 'mmartinezvaras@icloud.com',
  github: 'https://github.com/mmartinezvaras',
  linkedin: 'https://www.linkedin.com/in/marcosmartinezvaras/',
  interests: [
    {
      title: 'Big Data',
      text: {
        es: 'Pipelines, procesamiento de grandes volúmenes de datos y analítica que ayude a decidir.',
        en: 'Pipelines, large-scale data processing and analytics that help people make decisions.',
      },
    },
    {
      title: { es: 'IA', en: 'AI' },
      text: {
        es: 'IA aplicada e IA generativa: usarla en problemas reales, no solo en demos.',
        en: 'Applied and generative AI: putting it to work on real problems, not just demos.',
      },
    },
    {
      title: 'COBOL',
      text: {
        es: 'Sistemas heredados y mainframe: lo estoy aprendiendo para entenderlos y conectarlos con tecnologías actuales.',
        en: "Legacy and mainframe systems: I'm learning COBOL to understand them and connect them with modern technology.",
      },
    },
  ],
  education: [
    {
      period: 'Sep 2026 – Jun 2027',
      title: {
        es: 'Máster de FP en Big Data, IA aplicada e IA generativa',
        en: "Vocational Master's (Máster de FP) in Big Data, Applied AI and Generative AI",
      },
      center: 'U-tad',
      current: true,
    },
    {
      period: 'Sep 2024 – Jun 2026',
      title: {
        es: 'Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM)',
        en: 'Higher Technician in Multiplatform Application Development (DAM)',
      },
      center: 'IES Gonzalo Chacón',
      current: false,
    },
  ],
  experience: [
    {
      period: 'Mar – Jun 2026',
      title: { es: 'Desarrollador full-stack (prácticas) · 4 meses', en: 'Full-Stack Developer (internship) · 4 months' },
      company: 'Minsait (Indra Group)',
      text: {
        es: 'Participé en el desarrollo de una aplicación web para gestionar y generar credenciales: back-end y APIs REST con Java y Spring Boot, y front-end con Angular, TypeScript y Tailwind CSS. Dentro de un equipo profesional y con sus flujos reales: Git, revisiones y entregas por tareas.',
        en: 'Helped build a web application to manage and generate credentials: back-end and REST APIs with Java and Spring Boot, and a front-end with Angular, TypeScript and Tailwind CSS. As part of a professional team and within its real workflow: Git, reviews and task-based delivery.',
      },
    },
  ],
  // De la más reciente a la más antigua. 'image': insignia de Credly (se ve a 80 px; 160 px para pantallas retina)
  certifications: [
    {
      title: 'Python Essentials 2',
      issuer: 'Cisco',
      year: 'Oct 2026',
      url: 'https://www.credly.com/badges/50a0a413-61d9-47c9-be51-33c1361e98e5/public_url',
      image: 'https://images.credly.com/size/160x160/images/3f802526-7274-4230-91ab-f6d1a35340e6/image.png',
    },
    {
      title: 'Python Essentials 1',
      issuer: 'Cisco',
      year: 'Oct 2026',
      url: 'https://www.credly.com/badges/d5f2e3d3-7c41-4ec8-8fdd-0be91d3ac1a8/public_url',
      image: 'https://images.credly.com/size/160x160/images/68c0b94d-f6ac-40b1-a0e0-921439eb092e/image.png',
    },
    {
      title: 'Data Science Essentials with Python',
      issuer: 'Cisco',
      year: 'Oct 2026',
      url: 'https://www.credly.com/badges/3eb09829-dfb1-4eed-ada0-a2b9ffe9e77b/public_url',
      image: 'https://images.credly.com/size/160x160/images/62db59ef-19f9-4652-a00c-7582baee8177/blob',
    },
  ] as { title: string | L; issuer: string; year: string; url?: string; image?: string }[],
  languages: [
    { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo', en: 'Native' } },
    { name: { es: 'Inglés', en: 'English' }, level: 'C2 · LanguageCert' },
  ],
  extras: [
    {
      es: 'Disponibilidad inmediata a jornada completa',
      en: 'Available immediately for full-time work',
    },
    { es: 'Carnet de conducir', en: 'Driving licence' },
    {
      es: 'Experiencia dirigiendo un equipo de fútbol: liderazgo y organización',
      en: 'Experience coaching a football team: leadership and organisation',
    },
  ],
  // Solo tecnologías usadas en repos públicos (o en el CV, como COBOL y Git).
  skills: [
    {
      category: { es: 'IA generativa', en: 'Generative AI' },
      items: ['LLMs', 'RAG', { es: 'Búsqueda híbrida (BM25 + vectores)', en: 'Hybrid search (BM25 + vectors)' }, 'LangChain', 'Ollama', 'Gemini', 'AWS Bedrock', 'ChromaDB', 'Streamlit', { es: 'Evaluación LLM-as-judge', en: 'LLM-as-a-judge evaluation' }, 'Prompting'].map((name) => ({ name, learning: false })),
    },
    {
      category: 'Machine Learning',
      items: ['scikit-learn', 'LightGBM', 'SHAP', 'pandas', 'Jupyter', 'Matplotlib'].map((name) => ({ name, learning: false })),
    },
    {
      category: 'Big Data',
      items: ['PySpark', 'Delta Lake', 'Kafka', 'Hadoop HDFS', 'Hive', 'Parquet'].map((name) => ({ name, learning: false })),
    },
    {
      category: { es: 'Datos y backend', en: 'Data and back-end' },
      items: ['SQL', 'MySQL', 'MongoDB / PyMongo', 'Spring Boot', 'JPA / Hibernate'].map((name) => ({ name, learning: false })),
    },
    {
      category: { es: 'Calidad y DevOps', en: 'Quality and DevOps' },
      items: ['pytest', 'JUnit 5 / Mockito', 'GitHub Actions', 'Docker / Docker Compose', 'Git'].map((name) => ({ name, learning: false })),
    },
    {
      category: { es: 'Lenguajes y front-end', en: 'Languages and front-end' },
      items: ['Python', 'Java', 'TypeScript', 'JavaScript', 'Angular', 'Tailwind CSS', 'PrimeNG', 'HTML', 'CSS'].map((name) => ({ name, learning: false })),
    },
    {
      category: { es: 'Visión por computador', en: 'Computer vision' },
      items: ['OpenCV', 'face_recognition'].map((name) => ({ name, learning: false })),
    },
    {
      // En aprendizaje: lo mismo que dice el perfil de GitHub
      category: { es: 'Orquestación y modelado', en: 'Orchestration and modelling' },
      items: ['Apache Airflow', 'dbt'].map((name) => ({ name, learning: true })),
    },
    {
      category: 'Mainframe',
      items: [{ name: 'COBOL', learning: true }],
    },
  ],
};
