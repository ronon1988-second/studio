export interface Company {
  id: number;
  category: string;
  name: string;
  activity: string;
  extraDetail: string;
}

export const companyData: Company[] = [
  {
    id: 1,
    category: "Medios",
    name: "NexaCom",
    activity: "Producción y distribución de contenido multimedia y noticias digitales.",
    extraDetail: "Especializada en marketing de contenido y redes sociales.",
  },
  {
    id: 2,
    category: "Transporte",
    name: "TransGlobe",
    activity: "Servicios de transporte urbano e interurbano de carga y pasajeros.",
    extraDetail: "Foco en innovación logística y movilidad sustentable.",
  },
  {
    id: 3,
    category: "Educación",
    name: "EduNova",
    activity: "Plataformas educativas online y capacitación corporativa.",
    extraDetail: "Implementa IA para aprendizaje personalizado.",
  },
  {
    id: 4,
    category: "Tecnología",
    name: "TechCore",
    activity: "Desarrollo de software, aplicaciones y soluciones IoT.",
    extraDetail: "Reconocida por su innovación en inteligencia artificial.",
  },
  {
    id: 5,
    category: "Construcción",
    name: "InfraBuild",
    activity: "Proyectos de construcción de infraestructura y edificios inteligentes.",
    extraDetail: "Especialidad en diseño sostenible y eficiencia energética.",
  },
  {
    id: 6,
    category: "Finanzas",
    name: "Finara",
    activity: "Servicios bancarios, inversión y gestión de activos.",
    extraDetail: "Innovación en fintech y soluciones de pago digital.",
  },
  {
    id: 7,
    category: "Turismo",
    name: "GlobeTrips",
    activity: "Agencia de viajes, turismo corporativo y experiencias premium.",
    extraDetail: "Programa de fidelidad con incentivos para clientes frecuentes.",
  },
  {
    id: 8,
    category: "Energía",
    name: "SolEnergia",
    activity: "Generación y distribución de energía renovable.",
    extraDetail: "Proyectos de energía solar y eólica a gran escala.",
  },
  {
    id: 9,
    category: "Salud",
    name: "MediLife",
    activity: "Centros de salud, telemedicina y servicios farmacéuticos.",
    extraDetail: "Investigación en medicina preventiva y tecnología biomédica.",
  },
  {
    id: 10,
    category: "Alimentación",
    name: "NutriCorp",
    activity: "Producción y distribución de alimentos saludables y suplementos.",
    extraDetail: "Enfoque en productos orgánicos y sustentables.",
  },
];
