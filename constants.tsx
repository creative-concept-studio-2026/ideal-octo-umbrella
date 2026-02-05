
import { PricingPlan, ArchitectureNode } from './types';

export const PLANS: PricingPlan[] = [
  {
    name: "Standard (Activ)",
    price: "0 lei",
    minutes: "Minute Nelimitate",
    features: [
      "Transcriere Standard",
      "Rezumat AI de Bază",
      "Copiere Text (Clipboard)",
      "Identificare Vorbitor"
    ]
  },
  {
    name: "Plan Pro",
    price: "89 lei",
    minutes: "Minute Nelimitate",
    features: [
      "Identificare Vorbitori Avansată",
      "Rezumat Inteligent Complet",
      "Generare Mind-Map Vizual",
      "Chat cu Documentul",
      "Export PDF & Word"
    ],
    recommended: true
  },
  {
    name: "Business",
    price: "199 lei",
    minutes: "Minute Nelimitate",
    features: [
      "Analiză de Sentiment & Ton",
      "Integrare Zoom/Teams/Meet",
      "Securitate Enterprise (SSO)",
      "Suport Dedicat 24/7",
      "Template-uri Branduite"
    ]
  }
];

export const ARCHITECTURE: ArchitectureNode[] = [
  {
    title: "Motor de Transcriere",
    description: "Procesare multi-modală utilizând Whisper v3 pentru conversie voce-în-text de înaltă fidelitate.",
    icon: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
  },
  {
    title: "Strat Semantic",
    description: "Orchestrare Gemini 3 Pro pentru rezumate executive și urmărirea deciziilor.",
    icon: "M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
  },
  {
    title: "Pipeline Vectorial",
    description: "Bază de date vectorială Pinecone pentru funcționalitatea RAG 'Chat cu Transcrierea'.",
    icon: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
  },
  {
    title: "Procesare Async",
    description: "Sistem de cozi FastAPI + Celery pentru gestionarea fișierelor audio mari în mod concurent.",
    icon: "M12 6v6m0 0v6m0-6h6m-6 0H6"
  }
];
