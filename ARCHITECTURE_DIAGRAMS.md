# 🏗️ Diagrammes d'Architecture - BilanCompetence.AI

Ce document présente les diagrammes d'architecture du système BilanCompetence.AI pour faciliter la compréhension de la structure technique et des flux de données.

---

## 📐 1. Architecture Globale du Système

```mermaid
graph TB
    subgraph "Client Layer"
        A[React 19 Frontend]
        A1[Tailwind 4 UI]
        A2[tRPC Client]
        A3[Socket.io Client]
    end
    
    subgraph "API Gateway"
        B[Express Server]
        B1[tRPC Router]
        B2[Socket.io Server]
        B3[OAuth Middleware]
    end
    
    subgraph "Business Logic"
        C[tRPC Procedures]
        C1[Auth Router]
        C2[Bilan Router]
        C3[Competence Router]
        C4[Message Router]
        C5[Session Router]
        C6[Admin Router]
    end
    
    subgraph "External Services"
        D1[Google Gemini API]
        D2[France Travail API]
        D3[Resend Email API]
        D4[S3 Storage]
    end
    
    subgraph "Data Layer"
        E[(MySQL Database)]
        E1[Drizzle ORM]
        E2[12 Tables]
    end
    
    A --> A1
    A --> A2
    A --> A3
    A2 --> B1
    A3 --> B2
    B --> B1
    B --> B2
    B --> B3
    B1 --> C
    C --> C1
    C --> C2
    C --> C3
    C --> C4
    C --> C5
    C --> C6
    C --> D1
    C --> D2
    C --> D3
    C --> D4
    C --> E1
    E1 --> E
    E --> E2
    
    style A fill:#4F46E5,color:#fff
    style B fill:#7C3AED,color:#fff
    style C fill:#2563EB,color:#fff
    style E fill:#059669,color:#fff
```

---

## 🔄 2. Flux de Données Principal

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend React
    participant T as tRPC Router
    participant B as Business Logic
    participant AI as Google Gemini
    participant DB as MySQL Database
    participant S3 as S3 Storage
    
    U->>F: Action (ex: Créer un bilan)
    F->>T: trpc.bilan.create.useMutation()
    T->>B: protectedProcedure
    B->>B: Vérifier authentification
    B->>DB: Insérer nouveau bilan
    DB-->>B: Bilan créé (ID)
    B->>AI: Analyser compétences initiales
    AI-->>B: Recommandations IA
    B->>DB: Sauvegarder recommandations
    B->>S3: Upload documents (si présents)
    S3-->>B: URL des documents
    B->>DB: Mettre à jour URLs
    B-->>T: Réponse avec données complètes
    T-->>F: Données typées (SuperJSON)
    F-->>U: Affichage mis à jour
```

---

## 🗄️ 3. Schéma de Base de Données

```mermaid
erDiagram
    users ||--o{ bilans : "crée/gère"
    users ||--o{ messages : "envoie"
    users ||--o{ sessions : "planifie"
    users ||--o{ activity_logs : "génère"
    
    bilans ||--o{ competences : "contient"
    bilans ||--o{ evaluations : "possède"
    bilans ||--o{ recommendations : "reçoit"
    bilans ||--o{ documents : "génère"
    bilans ||--o{ messages : "associé"
    bilans ||--o{ sessions : "inclut"
    
    competences ||--o{ evaluations : "évaluée"
    
    users {
        int id PK
        string openId UK
        string name
        string email
        string role
        string photoUrl
        datetime createdAt
        datetime lastSignedIn
    }
    
    bilans {
        int id PK
        int beneficiaireId FK
        int consultantId FK
        string status
        string phase
        datetime startDate
        datetime endDate
        text notes
    }
    
    competences {
        int id PK
        int bilanId FK
        string name
        string category
        string level
        text description
    }
    
    evaluations {
        int id PK
        int competenceId FK
        int evaluatorId FK
        int score
        text feedback
        datetime evaluatedAt
    }
    
    recommendations {
        int id PK
        int bilanId FK
        string type
        string title
        text description
        int relevanceScore
        text aiAnalysis
    }
    
    messages {
        int id PK
        int senderId FK
        int recipientId FK
        int bilanId FK
        text content
        boolean isRead
        datetime sentAt
    }
    
    sessions {
        int id PK
        int bilanId FK
        int consultantId FK
        datetime scheduledAt
        int duration
        string status
        text notes
    }
    
    documents {
        int id PK
        int bilanId FK
        string type
        string title
        string fileUrl
        datetime generatedAt
    }
    
    activity_logs {
        int id PK
        int userId FK
        string action
        string entityType
        int entityId
        text details
        datetime timestamp
    }
```

---

## 🔐 4. Flux d'Authentification

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend
    participant E as Express Server
    participant O as OAuth Manus
    participant DB as Database
    participant S as Session Cookie
    
    U->>F: Clic sur "Se connecter"
    F->>F: Redirection vers getLoginUrl()
    F->>O: Demande d'authentification
    O->>O: Vérification credentials
    O-->>E: Callback avec code OAuth
    E->>O: Échange code contre token
    O-->>E: Token + user info (openId, name, email)
    E->>DB: upsertUser(openId, name, email)
    DB-->>E: User record
    E->>E: Générer JWT session
    E->>S: Set-Cookie (session token)
    E-->>F: Redirection vers /
    F->>E: Requête avec cookie
    E->>E: Vérifier JWT
    E->>DB: getUserByOpenId(openId)
    DB-->>E: User complet avec rôle
    E-->>F: ctx.user disponible
    F->>F: Afficher dashboard selon rôle
    F-->>U: Interface personnalisée
```

---

## 💬 5. Architecture de Messagerie Temps Réel

```mermaid
graph TB
    subgraph "Client Side"
        A[React Component]
        B[useSocket Hook]
        C[Socket.io Client]
    end
    
    subgraph "Server Side"
        D[Socket.io Server]
        E[Event Handlers]
        F[Room Management]
    end
    
    subgraph "Database"
        G[(messages table)]
        H[Message Queries]
    end
    
    A --> B
    B --> C
    C <-->|WebSocket| D
    D --> E
    E --> F
    E --> H
    H --> G
    
    E -->|Broadcast| D
    D -->|Emit| C
    C -->|Update State| B
    B -->|Re-render| A
    
    style C fill:#10B981,color:#fff
    style D fill:#059669,color:#fff
    style G fill:#2563EB,color:#fff
```

**Événements Socket.io** :
- `join_room` : Rejoindre une conversation
- `leave_room` : Quitter une conversation
- `send_message` : Envoyer un message
- `new_message` : Recevoir un nouveau message
- `user_typing` : Indicateur de frappe
- `user_online` : Présence en ligne
- `user_offline` : Déconnexion

---

## 🤖 6. Flux d'Analyse IA (Google Gemini)

```mermaid
sequenceDiagram
    participant C as Consultant
    participant F as Frontend
    participant T as tRPC
    participant B as Backend
    participant AI as Google Gemini API
    participant DB as Database
    
    C->>F: Demande d'analyse de compétences
    F->>T: trpc.competence.analyzeWithAI.useMutation()
    T->>B: Récupérer compétences du bilan
    B->>DB: SELECT competences WHERE bilanId = ?
    DB-->>B: Liste des compétences
    B->>B: Formater prompt pour Gemini
    B->>AI: invokeLLM({ messages, model })
    AI->>AI: Analyse des compétences
    AI->>AI: Identification des métiers compatibles
    AI->>AI: Suggestions de formations
    AI->>AI: Calcul des scores de compatibilité
    AI-->>B: Réponse structurée (JSON)
    B->>B: Parser la réponse IA
    B->>DB: INSERT recommendations
    B->>DB: UPDATE bilan (aiAnalysisDate)
    B->>DB: INSERT activity_log
    DB-->>B: Confirmation
    B-->>T: Recommandations + métadonnées
    T-->>F: Données typées
    F-->>C: Affichage des recommandations
```

---

## 📄 7. Flux de Génération de Documents PDF

```mermaid
graph LR
    A[Demande de génération] --> B[Récupération des données]
    B --> C[Bilan complet]
    B --> D[Compétences]
    B --> E[Évaluations]
    B --> F[Recommandations]
    
    C --> G[Formatage Markdown]
    D --> G
    E --> G
    F --> G
    
    G --> H[Conversion HTML]
    H --> I[Génération PDF pdf-lib]
    
    I --> J[Upload vers S3]
    J --> K[Enregistrement URL en DB]
    K --> L[Notification utilisateur]
    L --> M[Téléchargement disponible]
    
    style A fill:#4F46E5,color:#fff
    style I fill:#7C3AED,color:#fff
    style J fill:#2563EB,color:#fff
    style M fill:#059669,color:#fff
```

---

## 🔄 8. Cycle de Vie d'un Bilan de Compétences

```mermaid
stateDiagram-v2
    [*] --> Créé: Consultant crée le bilan
    
    Créé --> Préliminaire: Phase 1 démarre
    Préliminaire --> Investigation: Phase 2 démarre
    Investigation --> Conclusion: Phase 3 démarre
    
    Préliminaire --> EnPause: Pause demandée
    Investigation --> EnPause: Pause demandée
    Conclusion --> EnPause: Pause demandée
    EnPause --> Préliminaire: Reprise
    EnPause --> Investigation: Reprise
    EnPause --> Conclusion: Reprise
    
    Conclusion --> Terminé: Validation finale
    
    Créé --> Annulé: Annulation
    Préliminaire --> Annulé: Annulation
    Investigation --> Annulé: Annulation
    Conclusion --> Annulé: Annulation
    EnPause --> Annulé: Annulation
    
    Terminé --> [*]
    Annulé --> [*]
    
    note right of Préliminaire
        - Définition des objectifs
        - Auto-évaluation initiale
        - Planification des séances
    end note
    
    note right of Investigation
        - Analyse approfondie des compétences
        - Évaluations par le consultant
        - Recommandations IA
    end note
    
    note right of Conclusion
        - Synthèse des résultats
        - Plan d'action personnalisé
        - Génération des documents
    end note
```

---

## 🎯 9. Architecture des Rôles et Permissions

```mermaid
graph TB
    subgraph "Rôles Utilisateurs"
        A[Administrateur]
        B[Consultant]
        C[Bénéficiaire]
    end
    
    subgraph "Permissions Administrateur"
        A1[Gestion complète des utilisateurs]
        A2[Accès à tous les bilans]
        A3[Statistiques globales]
        A4[Exports de données]
        A5[Logs d'activité système]
        A6[Configuration plateforme]
    end
    
    subgraph "Permissions Consultant"
        B1[Créer/gérer ses bilans]
        B2[Évaluer les compétences]
        B3[Planifier des séances]
        B4[Messagerie avec bénéficiaires]
        B5[Générer des documents]
        B6[Demander analyses IA]
    end
    
    subgraph "Permissions Bénéficiaire"
        C1[Voir son bilan]
        C2[Auto-évaluation]
        C3[Messagerie avec consultant]
        C4[Consulter recommandations]
        C5[Télécharger documents]
        C6[Voir planning séances]
    end
    
    A --> A1
    A --> A2
    A --> A3
    A --> A4
    A --> A5
    A --> A6
    
    B --> B1
    B --> B2
    B --> B3
    B --> B4
    B --> B5
    B --> B6
    
    C --> C1
    C --> C2
    C --> C3
    C --> C4
    C --> C5
    C --> C6
    
    style A fill:#DC2626,color:#fff
    style B fill:#2563EB,color:#fff
    style C fill:#059669,color:#fff
```

---

## 🌐 10. Architecture de Déploiement

```mermaid
graph TB
    subgraph "Production Environment"
        A[Load Balancer]
        
        subgraph "Application Servers"
            B1[Express Instance 1]
            B2[Express Instance 2]
            B3[Express Instance N]
        end
        
        subgraph "Database Cluster"
            C1[(MySQL Primary)]
            C2[(MySQL Replica 1)]
            C3[(MySQL Replica 2)]
        end
        
        subgraph "External Services"
            D1[S3 Storage]
            D2[Google Gemini API]
            D3[Resend Email]
            D4[France Travail API]
        end
        
        subgraph "Monitoring & Logs"
            E1[Application Logs]
            E2[Error Tracking]
            E3[Performance Metrics]
        end
    end
    
    A --> B1
    A --> B2
    A --> B3
    
    B1 --> C1
    B2 --> C1
    B3 --> C1
    
    C1 --> C2
    C1 --> C3
    
    B1 --> D1
    B1 --> D2
    B1 --> D3
    B1 --> D4
    
    B2 --> D1
    B2 --> D2
    B2 --> D3
    B2 --> D4
    
    B3 --> D1
    B3 --> D2
    B3 --> D3
    B3 --> D4
    
    B1 --> E1
    B2 --> E1
    B3 --> E1
    
    B1 --> E2
    B2 --> E2
    B3 --> E2
    
    B1 --> E3
    B2 --> E3
    B3 --> E3
    
    style A fill:#4F46E5,color:#fff
    style C1 fill:#059669,color:#fff
    style D1 fill:#2563EB,color:#fff
    style E1 fill:#7C3AED,color:#fff
```

---

## 📊 Légende des Couleurs

- **Violet** : Couche Frontend (React, UI)
- **Bleu** : Couche Backend (Express, tRPC)
- **Vert** : Couche Data (Database, Storage)
- **Rouge** : Rôles administratifs
- **Orange** : Services externes

---

## 🔗 Références

- **React 19** : https://react.dev
- **tRPC 11** : https://trpc.io
- **Socket.io** : https://socket.io
- **Drizzle ORM** : https://orm.drizzle.team
- **Google Gemini** : https://ai.google.dev
- **Tailwind CSS 4** : https://tailwindcss.com

---

**Document créé le** : 8 novembre 2025  
**Version du projet** : 3f795201  
**Auteur** : Équipe BilanCompetence.AI
