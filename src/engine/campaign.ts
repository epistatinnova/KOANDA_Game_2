import type { CampaignStage, CampaignWorld } from './types';

export const CAMPAIGN_WORLDS: CampaignWorld[] = [
  {
    id: 1,
    name: 'Monde 1 : Initiation',
    subtitle: 'Découverte des règles',
    description: 'Grilles compactes et premiers tracés pour maîtriser l’ordre des points.',
    stages: [
      {
        id: 'w1-s1',
        worldId: 1,
        stageNumber: 1,
        title: 'Premiers pas',
        description: 'Apprenez à relier les points sans laisser une seule case vide.',
        weights: { FACILE: 65, MOYEN: 25, DIFFICILE: 8, TRES_DIFFICILE: 2 },
        objectives: [
          {
            id: 'w1-s1-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 3 niveaux',
            target: 3,
          },
          {
            id: 'w1-s1-o2',
            type: 'NO_HINT_WINS',
            label: 'Réussir 1 niveau sans indice',
            target: 1,
          },
        ],
        rewardTitle: 'Badge Apprenti du Tracé',
      },
      {
        id: 'w1-s2',
        worldId: 1,
        stageNumber: 2,
        title: 'Continuité parfaite',
        description: 'Anticipez vos virages pour éviter les culs-de-sac.',
        weights: { FACILE: 50, MOYEN: 35, DIFFICILE: 10, TRES_DIFFICILE: 5 },
        objectives: [
          {
            id: 'w1-s2-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 4 niveaux',
            target: 4,
          },
          {
            id: 'w1-s2-o2',
            type: 'WIN_STREAK',
            label: 'Réussir 2 niveaux consécutifs',
            target: 2,
          },
        ],
        rewardTitle: 'Insigne Précision',
      },
      {
        id: 'w1-s3',
        worldId: 1,
        stageNumber: 3,
        title: 'Élan initial',
        description: 'Optimisez votre vitesse tout en évitant les indices.',
        weights: { FACILE: 40, MOYEN: 35, DIFFICILE: 18, TRES_DIFFICILE: 7 },
        objectives: [
          {
            id: 'w1-s3-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 5 niveaux',
            target: 5,
          },
          {
            id: 'w1-s3-o2',
            type: 'MIN_SCORE',
            label: 'Cumuler 600 points sur l’étape',
            target: 600,
          },
        ],
        rewardTitle: 'Maîtrise de l’Initiation',
      },
    ],
  },
  {
    id: 2,
    name: 'Monde 2 : Exploration',
    subtitle: 'Formes variées et obstacles',
    description: 'Grilles en L, en U et premières cellules bloquées sur le parcours.',
    stages: [
      {
        id: 'w2-s1',
        worldId: 2,
        stageNumber: 1,
        title: 'Contours brisés',
        description: 'Naviguez autour des blocs infranchissables.',
        weights: { FACILE: 25, MOYEN: 45, DIFFICILE: 22, TRES_DIFFICILE: 8 },
        objectives: [
          {
            id: 'w2-s1-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 4 niveaux',
            target: 4,
          },
          {
            id: 'w2-s1-o2',
            type: 'NO_HINT_WINS',
            label: 'Réussir 2 niveaux sans indice',
            target: 2,
          },
        ],
        rewardTitle: 'Éclaireur des Grilles',
      },
      {
        id: 'w2-s2',
        worldId: 2,
        stageNumber: 2,
        title: 'Angles cachés',
        description: 'Prenez le contrôle des extensions latérales.',
        weights: { FACILE: 20, MOYEN: 40, DIFFICILE: 28, TRES_DIFFICILE: 12 },
        objectives: [
          {
            id: 'w2-s2-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 5 niveaux',
            target: 5,
          },
          {
            id: 'w2-s2-o2',
            type: 'UNDER_TIME',
            label: 'Terminer un niveau en moins de 45s',
            target: 45,
          },
        ],
        rewardTitle: 'Compas d’Exploration',
      },
      {
        id: 'w2-s3',
        worldId: 2,
        stageNumber: 3,
        title: 'Détour obligatoire',
        description: 'Relevez un premier vrai défi de planification.',
        weights: { FACILE: 15, MOYEN: 35, DIFFICILE: 35, TRES_DIFFICILE: 15 },
        objectives: [
          {
            id: 'w2-s3-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 5 niveaux',
            target: 5,
          },
          {
            id: 'w2-s3-o2',
            type: 'COMPLETE_DIFFICULTY',
            label: 'Terminer 1 niveau Difficile',
            target: 1,
            requiredDifficulty: 'DIFFICILE',
          },
        ],
        rewardTitle: 'Vainqueur de l’Exploration',
      },
    ],
  },
  {
    id: 3,
    name: 'Monde 3 : Stratégie',
    subtitle: 'Anticipation avancée',
    description: 'Passages étroits et points numérotés exigeant une lecture globale.',
    stages: [
      {
        id: 'w3-s1',
        worldId: 3,
        stageNumber: 1,
        title: 'Goulots d’étranglement',
        description: 'Identifiez les passages obligatoires avant de tracer.',
        weights: { FACILE: 12, MOYEN: 33, DIFFICILE: 38, TRES_DIFFICILE: 17 },
        objectives: [
          {
            id: 'w3-s1-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 5 niveaux',
            target: 5,
          },
          {
            id: 'w3-s1-o2',
            type: 'NO_HINT_WINS',
            label: 'Réussir 3 niveaux sans indice',
            target: 3,
          },
        ],
        rewardTitle: 'Architecte du Chemin',
      },
      {
        id: 'w3-s2',
        worldId: 3,
        stageNumber: 2,
        title: 'Parcours en zigzag',
        description: 'Évitez de couper la grille en deux zones isolées.',
        weights: { FACILE: 10, MOYEN: 28, DIFFICILE: 40, TRES_DIFFICILE: 22 },
        objectives: [
          {
            id: 'w3-s2-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 5 niveaux',
            target: 5,
          },
          {
            id: 'w3-s2-o2',
            type: 'WIN_STREAK',
            label: 'Réussir 3 niveaux consécutifs',
            target: 3,
          },
        ],
        rewardTitle: 'Stratège Confirmé',
      },
      {
        id: 'w3-s3',
        worldId: 3,
        stageNumber: 3,
        title: 'Équilibre des points',
        description: 'Maîtrisez la cadence sur de grandes surfaces.',
        weights: { FACILE: 10, MOYEN: 25, DIFFICILE: 40, TRES_DIFFICILE: 25 },
        objectives: [
          {
            id: 'w3-s3-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 6 niveaux',
            target: 6,
          },
          {
            id: 'w3-s3-o2',
            type: 'MIN_SCORE',
            label: 'Cumuler 1 800 points sur l’étape',
            target: 1800,
          },
        ],
        rewardTitle: 'Sceau de Stratégie',
      },
    ],
  },
  {
    id: 4,
    name: 'Monde 4 : Expert',
    subtitle: 'Contraintes complexes',
    description: 'Labyrinthes irréguliers à forte densité de virages et de points.',
    stages: [
      {
        id: 'w4-s1',
        worldId: 4,
        stageNumber: 1,
        title: 'Chambres isolées',
        description: 'Reliez chaque alcôve dans le bon ordre.',
        weights: { FACILE: 8, MOYEN: 20, DIFFICILE: 42, TRES_DIFFICILE: 30 },
        objectives: [
          {
            id: 'w4-s1-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 5 niveaux',
            target: 5,
          },
          {
            id: 'w4-s1-o2',
            type: 'COMPLETE_DIFFICULTY',
            label: 'Terminer 2 niveaux Difficile ou +',
            target: 2,
            requiredDifficulty: 'DIFFICILE',
          },
        ],
        rewardTitle: 'Analyste d’Élite',
      },
      {
        id: 'w4-s2',
        worldId: 4,
        stageNumber: 2,
        title: 'Précision chirurgicale',
        description: 'Moins d’indices, plus de rigueur.',
        weights: { FACILE: 5, MOYEN: 18, DIFFICILE: 42, TRES_DIFFICILE: 35 },
        objectives: [
          {
            id: 'w4-s2-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 6 niveaux',
            target: 6,
          },
          {
            id: 'w4-s2-o2',
            type: 'NO_HINT_WINS',
            label: 'Réussir 3 niveaux sans indice',
            target: 3,
          },
        ],
        rewardTitle: 'Couronne d’Expert',
      },
    ],
  },
  {
    id: 5,
    name: 'Monde 5 : Maître du Parcours',
    subtitle: 'Défis de logique pure',
    description: 'Grilles étendues, méandres serrés et résolution sans compromis.',
    stages: [
      {
        id: 'w5-s1',
        worldId: 5,
        stageNumber: 1,
        title: 'Le Grand Labyrinthe',
        description: 'Prouvez votre maîtrise sur les plateaux les plus exigeants.',
        weights: { FACILE: 5, MOYEN: 15, DIFFICILE: 35, TRES_DIFFICILE: 45 },
        objectives: [
          {
            id: 'w5-s1-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 6 niveaux',
            target: 6,
          },
          {
            id: 'w5-s1-o2',
            type: 'COMPLETE_DIFFICULTY',
            label: 'Terminer 2 niveaux Très difficile',
            target: 2,
            requiredDifficulty: 'TRES_DIFFICILE',
          },
        ],
        rewardTitle: 'Virtuose du Tracé',
      },
      {
        id: 'w5-s2',
        worldId: 5,
        stageNumber: 2,
        title: 'Sommet du Défi',
        description: 'L’épreuve ultime du logique et de la régularité.',
        weights: { FACILE: 5, MOYEN: 10, DIFFICILE: 30, TRES_DIFFICILE: 55 },
        objectives: [
          {
            id: 'w5-s2-o1',
            type: 'COMPLETE_LEVELS',
            label: 'Terminer 8 niveaux',
            target: 8,
          },
          {
            id: 'w5-s2-o2',
            type: 'NO_HINT_WINS',
            label: 'Réussir 4 niveaux sans indice',
            target: 4,
          },
          {
            id: 'w5-s2-o3',
            type: 'MIN_SCORE',
            label: 'Cumuler 3 500 points sur l’étape',
            target: 3500,
          },
        ],
        rewardTitle: 'Grand Maître KOANDA',
      },
    ],
  },
];

export function getAllCampaignStages(): CampaignStage[] {
  return CAMPAIGN_WORLDS.flatMap((w) => w.stages);
}

export function getStageById(stageId: string): CampaignStage | undefined {
  return getAllCampaignStages().find((s) => s.id === stageId);
}
